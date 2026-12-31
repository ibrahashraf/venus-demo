import { mongooseConnect } from "@/lib/mongoose";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { isAdminRequest } from "./auth/[...nextauth]";
import { sendMetaPurchaseEvent } from "@/lib/metaConversionsApi";

export default async function handler(req, res) {
  await mongooseConnect();
  await isAdminRequest(req, res);

  if (req.method === "GET") {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json(orders);
  }

  if (req.method === "PUT") {
    const { orderId, status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!orderId || !status) {
      return res.status(400).json({
        error: "Missing orderId or status",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid order status",
      });
    }

    let order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    let shouldSendPurchase = false;

    // First transition: Pending -> Confirmed
    if (order.status === "Pending" && status === "Confirmed") {
      const claimedOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          status: "Pending",
        },
        {
          $set: {
            status: "Confirmed",
            metaPurchaseEventId: `purchase_${order.orderNumber}`,
            metaPurchaseStatus: "pending",
            metaPurchaseEventTime: new Date(),
            metaPurchaseLastError: null,
          },
        },
        { new: true }
      );

      // Another request may have changed the order first.
      if (!claimedOrder) {
        return res.status(409).json({
          error: "Order status was changed by another request",
        });
      }

      order = claimedOrder;
      shouldSendPurchase = true;
    }

    // Retry an event that previously failed.
    else if (
      order.status === "Confirmed" &&
      status === "Confirmed" &&
      order.metaPurchaseStatus === "failed"
    ) {
      const claimedOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          status: "Confirmed",
          metaPurchaseStatus: "failed",
        },
        {
          $set: {
            metaPurchaseStatus: "pending",
            metaPurchaseLastError: null,
          },
        },
        { new: true }
      );

      if (claimedOrder) {
        order = claimedOrder;
        shouldSendPurchase = true;
      } else {
        order = await Order.findById(orderId);
      }
    }

    // Other order status changes.
    else if (order.status !== status) {
      const updatedOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          status: order.status,
        },
        {
          $set: { status },
        },
        { new: true }
      );

      if (!updatedOrder) {
        return res.status(409).json({
          error: "Order status was changed by another request",
        });
      }

      order = updatedOrder;
    }

    // No status change.
    else {
      return res.status(200).json(order);
    }

    // Send Purchase after the order has been confirmed.
    if (shouldSendPurchase) {
      try {
        let customerEmail = null;

        if (order.user) {
          const customer = await User.findById(order.user)
            .select("email")
            .lean();

          customerEmail = customer?.email || null;
        }

        await sendMetaPurchaseEvent(order, customerEmail);

        order = await Order.findOneAndUpdate(
          {
            _id: order._id,
            metaPurchaseStatus: "pending",
            metaPurchaseEventId: order.metaPurchaseEventId,
          },
          {
            $set: {
              metaPurchaseStatus: "sent",
              metaPurchaseSentAt: new Date(),
              metaPurchaseLastError: null,
            },
            $inc: {
              metaPurchaseAttempts: 1,
            },
          },
          { new: true }
        );

      } catch (error) {
        console.error(
          `Meta Purchase failed for order ${order.orderNumber}:`,
          error.message
        );

        order = await Order.findOneAndUpdate(
          {
            _id: order._id,
            metaPurchaseStatus: "pending",
          },
          {
            $set: {
              metaPurchaseStatus: "failed",
              metaPurchaseLastError: String(error.message).slice(0, 500),
            },
            $inc: {
              metaPurchaseAttempts: 1,
            },
          },
          { new: true }
        );
      }
    }

    return res.status(200).json(order);
  }

  return res.status(405).json({
    error: "Method not allowed",
  });
}