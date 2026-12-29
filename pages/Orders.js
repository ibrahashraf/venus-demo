
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import InvoicePDF from "@/components/InvoicePDF";
import ErrorBoundary from "@/components/ErrorBoundary";
import axiosClient from "@/lib/axiosClient";
import Head from "next/head";
import {
  CaretDownIcon ,
  ShoppingBagIcon ,
  TruckIcon ,
  CreditCardIcon ,
  ReceiptIcon ,
  CalendarDotsIcon ,
} from "@phosphor-icons/react";

export default function OrdersPage() {
  const { status } = useSession();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await axiosClient.get("/api/orders");

        if (!cancelled) {
          setOrders(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError("حدث خطأ أثناء تحميل طلباتك");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [status]);

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("en-EG")} جنيه`;

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const statusLabels = {
    Pending: "قيد الانتظار",
    Confirmed: "تم التأكيد",
    Shipped: "تم الشحن",
    Delivered: "تم التوصيل",
    Cancelled: "ملغي",
  };

  const statusStyles = {
    Pending: "bg-yellow-100 text-yellow-700",
    Confirmed: "bg-blue-100 text-blue-700",
    Shipped: "bg-purple-100 text-purple-700",
    Delivered: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  const cancellationLabels = {
    requested: "تم إرسال طلب الإلغاء، في انتظار المراجعة.",
    approved: "تمت الموافقة على طلب الإلغاء.",
    denied: "تم رفض طلب الإلغاء.",
  };

  if (status === "loading") {
    return (
      <p className="text-center py-20">جاري التحميل...</p>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-20">
        <p>يرجى تسجيل الدخول لعرض طلباتك.</p>
        <Link href="/login" className="underline mt-3 inline-block">
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>طلباتي | Venus Outlet</title>
        <meta
          name="description"
          content="تابع طلباتك السابقة وحالة التوصيل من فينوس أوتليت."
        />
      </Head>

      <ErrorBoundary>
        <div className="max-w-3xl mx-auto px-4 py-12 min-h-[60vh]" dir="rtl">

          {/* Page Header */}
          <div className="text-center mb-10 flex flex-col items-center justify-center gap-1">
            <ShoppingBagIcon
              className="text-gray-500"
              style={{ fontSize: 40 }}
            />

            <h1 className="text-3xl font-bold mb-2">
              طلباتي
            </h1>

            <p className="text-gray-500">
              يمكنك متابعة طلباتك ومراجعة تفاصيلها.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="border rounded-sm p-5 animate-pulse space-y-4"
                >
                  <div className="h-5 bg-gray-200 rounded w-32" />
                  <div className="h-4 bg-gray-200 rounded w-48" />
                  <div className="h-4 bg-gray-200 rounded w-24" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="text-center py-12">
              <p className="text-red-500">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="underline mt-3"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* Empty Orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="text-center border rounded-sm p-10 space-y-4">
              <ShoppingBagIcon
                className="text-gray-400"
                fontSize={48}
              />

              <p className="text-gray-600">
                لا توجد طلبات حتى الآن.
              </p>

              <Link
                href="/"
                className="inline-block bg-black text-white px-6 py-3 rounded-sm"
              >
                تصفح المنتجات
              </Link>
            </div>
          )}

          {/* Orders */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-4">

              {orders.map((order) => {
                const cancellationStatus =
                  order.cancellationRequest?.status || "none";

                const canCancel =
                  ["Pending", "Confirmed"].includes(order.status) &&
                  cancellationStatus === "none";

                return (
                  <details
                    key={order._id}
                    className="group border rounded-sm bg-secondary shadow-sm"
                  >

                    {/* Collapsed Summary */}
                    <summary className="list-none cursor-pointer p-4 sm:p-5">

                      <div className="flex items-center justify-between gap-3">

                        <div className="min-w-0 space-y-2">

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-lg" dir="ltr">
                              {order.orderNumber || "طلب"}
                            </span>

                            <span
                              className={`text-xs px-2 py-1 rounded-sm ${
                                statusStyles[order.status] ||
                                "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {statusLabels[order.status] || order.status}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <CalendarDotsIcon fontSize={18} />
                            <span dir="ltr">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>

                          <p className="font-semibold">
                            {formatPrice(order.total)}
                          </p>

                        </div>

                        <div className="flex items-center gap-1 text-gray-500 shrink-0">
                          <span className="text-sm hidden sm:inline">
                            التفاصيل
                          </span>

                          <CaretDownIcon
                            className="transition-transform duration-200 group-open:rotate-180"
                          />
                        </div>

                      </div>
                    </summary>

                    {/* Expanded Details */}
                    <div className="border-t p-4 sm:p-5 space-y-6">

                      {/* Products */}
                      <section className="space-y-4">

                        <h3 className="font-bold flex items-center gap-2">
                          <ShoppingBagIcon fontSize={18} />
                          المنتجات ({order.line_items.length})
                        </h3>

                        {order.line_items.map((item, index) => (
                          <div
                            key={item._id || index}
                            className="flex justify-between gap-4 border-b last:border-0 pb-3 last:pb-0"
                          >
                            <div className="space-y-1">
                              <p className="font-semibold">
                                {item.title}
                              </p>

                              <p className="text-sm text-gray-500">
                                اللون: {item.color || "غير محدد"}
                                {" · "}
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

                      </section>

                      {/* Invoice Summary */}
                      <section className="border-y py-4 space-y-3">

                        <h3 className="font-bold flex items-center gap-2 mb-3">
                          <ReceiptIcon fontSize={18} />
                          ملخص الفاتورة
                        </h3>

                        <div className="flex justify-between text-sm">
                          <span>المجموع الفرعي</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>الشحن</span>
                          <span>{formatPrice(order.shippingCost)}</span>
                        </div>

                        {order.discount > 0 && (
                          <div className="flex justify-between text-sm text-green-600">
                            <span>الخصم</span>
                            <span>- {formatPrice(order.discount)}</span>
                          </div>
                        )}

                        <div className="flex justify-between font-bold text-lg pt-2 border-t">
                          <span>الإجمالي</span>
                          <span>{formatPrice(order.total)}</span>
                        </div>

                      </section>

                      {/* Delivery Information */}
                      <section className="space-y-3">

                        <h3 className="font-bold flex items-center gap-2">
                          <TruckIcon fontSize={18} />
                          بيانات التوصيل
                        </h3>

                        <div className="text-sm space-y-2 text-gray-600">
                          <p>
                            <strong className="text-gray-900">الاسم:</strong>
                            {" "}{order.name}
                          </p>

                          <p>
                            <strong className="text-gray-900">الهاتف:</strong>
                            {" "}{order.phone}
                          </p>

                          <p>
                            <strong className="text-gray-900">العنوان:</strong>
                            {" "}{order.address}, {order.city}, {order.governorate}
                          </p>
                        </div>

                      </section>

                      {/* Payment Information */}
                      <section className="space-y-3">

                        <h3 className="font-bold flex items-center gap-2">
                          <CreditCardIcon fontSize={18} />
                          معلومات الدفع
                        </h3>

                        <div className="text-sm space-y-2">
                          <div className="flex justify-between gap-2">
                            <span className="text-gray-500">طريقة الدفع</span>

                            <span>
                              {order.paymentMethod === "Pay on Delivery"
                                ? "الدفع عند الاستلام"
                                : order.paymentMethod === "Paymob"
                                ? "الدفع الإلكتروني"
                                : order.paymentMethod}
                            </span>
                          </div>

                          <div className="flex justify-between gap-2">
                            <span className="text-gray-500">حالة الدفع</span>

                            <span className={order.paid ? "text-green-600" : "text-gray-600"}>
                              {order.paid ? "مدفوع" : "غير مدفوع"}
                            </span>
                          </div>

                        </div>

                      </section>

                      {/* Cancellation Information */}
                      {cancellationStatus !== "none" && (
                        <div className="text-sm border rounded-sm p-3">
                          <p className={
                            cancellationStatus === "approved"
                              ? "text-green-600"
                              : cancellationStatus === "denied"
                              ? "text-red-500"
                              : "text-yellow-600"
                          }>
                            {cancellationLabels[cancellationStatus]}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-4 border-t pt-4">

                        {canCancel && (
                          <Link
                            href={`/orders/${order._id}`}
                            className="text-red-600 text-sm font-semibold hover:underline"
                          >
                            طلب إلغاء
                          </Link>
                        )}

                        {order.paid && order.status !== "Cancelled" && (
                          <div className="text-primary text-sm font-semibold">
                            <PDFDownloadLink
                              document={<InvoicePDF order={order} />}
                              fileName={`invoice-${order.orderNumber || order._id}.pdf`}
                            >
                              {({ loading }) =>
                                loading ? "جاري تجهيز الفاتورة..." : "تحميل الفاتورة"
                              }
                            </PDFDownloadLink>
                          </div>
                        )}

                      </div>

                    </div>
                  </details>
                );
              })}

            </div>
          )}

        </div>
      </ErrorBoundary>
    </>
  );
}
