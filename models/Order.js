import mongoose, { model, models, Schema } from "mongoose";

const OrderSchema = new Schema({
    orderNumber: { type: String, unique: true, required: true},
    user: { type: mongoose.Types.ObjectId, ref: 'User', required: false },
    line_items: [
        {
          productId: { type: Schema.Types.ObjectId, ref: "Product" },
          title: String,
          price: Number,
          quantity: Number,
          color: String,
          size: String,
        }
    ],
    phone: String,
    name: String,
    address: String,
    city: String,
    governorate: String,
    paid: Boolean,
    subtotal: Number,
    shippingCost: Number,
    totalBeforeDiscount: Number,
    promotionIds: [{ type: mongoose.Types.ObjectId, ref: 'Promotion' }],
    couponCodeId: { type: mongoose.Types.ObjectId, ref: 'Promotion' },
    discount: Number,
    total: Number,
    paymentMethod: {
        type: String,
        enum: ['Paymob', 'Pay on Delivery'],
        default: 'Pay on Delivery',
    },
    paymobOrderId: String,
    paymobTrnxId: String,
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending',
    },
    // Meta attribution data captured during checkout
    metaFbp: String,
    metaFbc: String,
    metaClientIpAddress: String,
    metaClientUserAgent: String,

    // Meta Purchase event delivery
    metaPurchaseEventId: String,
    metaPurchaseStatus: {
        type: String,
        enum: ["not_sent", "pending", "sent", "failed"],
        default: "not_sent",
    },
    metaPurchaseEventTime: Date,
    metaPurchaseSentAt: Date,
    metaPurchaseAttempts: {
        type: Number,
        default: 0,
    },
    metaPurchaseLastError: String,
    cancellationRequest: {
        type: {
            status: {
            type: String,
            enum: ['requested', 'approved', 'denied', 'none'],
            default: 'none',
            },
            reason: String,
            requestedAt: Date,
            respondedAt: Date,
        },
        default: {
            status: 'none',
        },
    },
}, {
    timestamps: true,
}); 

export const Order = models?.Order || model('Order', OrderSchema);
    