
import { useState, useEffect } from "react";
import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import axiosClient from "@/lib/axiosClient";
import {
  CheckCircleIcon ,
  PackageIcon ,
  MapPinIcon ,
  CreditCardIcon ,
  PhoneIcon ,
  ShoppingBagIcon ,
} from "@phosphor-icons/react";

export default function ThankYouPage() {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const orderNumber = router.query.orderNumber;

  useEffect(() => {
    if (!router.isReady) return;

    if (!orderNumber || typeof orderNumber !== "string") {
      setError("رقم الطلب غير موجود");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      setOrder(null);

      try {
        const res = await axiosClient.get(
          `/api/orders/${encodeURIComponent(orderNumber)}`
        );

        if (!cancelled) {
          setOrder(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError("حدث خطأ أثناء تحميل بيانات الطلب");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [router.isReady, orderNumber]);

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("en-EG")} EGP`;

  const statusLabels = {
    Pending: "قيد المراجعة",
    Confirmed: "تم تأكيد الطلب",
    Shipped: "تم شحن الطلب",
    Delivered: "تم التوصيل",
    Cancelled: "تم إلغاء الطلب",
  };

  return (
    <>
      <Head>
        <title>تأكيد الطلب | Venus Outlet</title>
        <meta
          name="description"
          content="تفاصيل طلبك من فينوس أوتليت."
        />
      </Head>

      <div className="max-w-3xl mx-auto px-4 py-12" dir="rtl">

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <p className="text-lg">جارٍ تحميل بيانات الطلب...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-20 space-y-5">
            <p className="text-lg text-red-500">{error}</p>
            <Link href="/" className="underline">
              العودة إلى المتجر
            </Link>
          </div>
        )}

        {/* Order Confirmation */}
        {!loading && order && (
          <div className="space-y-7">

            {/* Success Header */}
            <div className="text-center space-y-3 flex flex-col items-center justify-center">
              <CheckCircleIcon
                className="text-green-600"
                style={{ fontSize: 64 }}
              />

              <h1 className="text-3xl font-bold">
                شكراً لطلبك!
              </h1>

              <p className="text-gray-600">
                تم استلام طلبك بنجاح، سنتواصل معك عبر واتساب لتأكيد الطلب وموعد التوصيل.
              </p>

              <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-sm">
                <span className="w-2 h-2 rounded-full bg-green-600" />
                {statusLabels[order.status] || order.status}
              </div>
            </div>

            {/* Order Number */}
            <div className="bg-secondary border rounded-sm p-5 text-center">
              <p className="text-gray-500 mb-2">
                رقم الطلب
              </p>

              <p className="text-2xl font-bold tracking-wide" dir="ltr">
                {order.orderNumber}
              </p>
            </div>

            {/* Products */}
            <div className="bg-secondary border rounded-sm p-5 space-y-5">
              <div className="flex items-center gap-2 border-b pb-4">
                <ShoppingBagIcon fontSize={24} />
                <h2 className="text-xl font-bold">
                  تفاصيل الطلب
                </h2>
              </div>

              {order.line_items.map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex gap-4 items-center border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1 space-y-1">
                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

                    <p className="text-sm text-gray-500">
                      اللون: {item.color || "غير محدد"}
                    </p>

                    <p className="text-sm text-gray-500">
                      المقاس: {item.size || "غير محدد"}
                    </p>

                    <p className="text-sm text-gray-500">
                      الكمية: {item.quantity}
                    </p>
                  </div>

                  <p className="font-semibold whitespace-nowrap">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="bg-secondary border rounded-sm p-5 space-y-4">
              <h2 className="text-xl font-bold border-b pb-4">
                ملخص الفاتورة
              </h2>

              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>

              {order.shippingCost > 0 && (
                <div className="flex justify-between">
                  <span>الشحن</span>
                  <span>{formatPrice(order.shippingCost)}</span>
                </div>
              )}

              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>الخصم</span>
                  <span>- {formatPrice(order.discount)}</span>
                </div>
              )}

              <div className="flex justify-between font-bold text-xl border-t pt-4">
                <span>الإجمالي</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-secondary border rounded-sm p-5 space-y-4">
              <h2 className="text-xl font-bold border-b pb-4">
                بيانات التوصيل
              </h2>

              <div className="flex items-start gap-3">
                <PackageIcon className="text-gray-500" fontSize={18} />
                <div>
                  <p className="font-semibold">{order.name}</p>
                  <p className="text-sm text-gray-600">
                    {order.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPinIcon className="text-gray-500" fontSize={18} />
                <p className="text-gray-600">
                  {order.address}, {order.city}, {order.governorate}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <CreditCardIcon className="text-gray-500" fontSize={18} />
                <p>
                  {order.paymentMethod === "Pay on Delivery"
                    ? "الدفع عند الاستلام"
                    : "الدفع الإلكتروني"}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 border rounded-sm p-5 text-center space-y-4">
              <p className="text-gray-700">
                يمكنك متابعة حالة طلبك من خلال حسابك.
              </p>

              <Link
                href="/Orders"
                className="inline-block bg-black text-white px-6 py-3 rounded-sm hover:bg-gray-800 transition"
              >
                عرض طلباتي
              </Link>

              <div>
                <Link href="/" className="text-sm text-gray-500 underline">
                  العودة إلى المتجر
                </Link>
              </div>
            </div>

          </div>
        )}
      </div>
    </>
  );
}
