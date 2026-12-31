import CheckoutItems from "@/components/cart/CheckoutItems";
import { trackMetaEvent } from "@/lib/metaPixel";
import ShippingForm from "@/components/cart/ShippingForm";
import { useRef, useState } from "react";
import { event } from "@/lib/gtag";
import { useContext } from "react";
import { CartContext } from "@/contexts/CartContext";
import { PencilSimpleLineIcon  } from "@phosphor-icons/react";
import ErrorBoundary from "../ErrorBoundary";
import axiosClient from "@/lib/axiosClient";
import { PuffLoader } from "react-spinners";
import Button from "../ui/Button";

export default function CartSecondStep( { 
  products, 
  cart, 
  subtotal, 
  discountAmount, 
  total, 
  state, 
  dispatch, 
  shippingOptions, 
  setCartStep, 
  editMode,
  setEditMode,
  shippingCost,
  estimatedDelivery,
  totalBeforeDiscount,
  appliedPromotions,
  appliedCoupon,
  couponDiscount,
} ) {
  
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Pay on Delivery");
  const { clearCart } = useContext(CartContext);
  const hasPopulated = useRef(false);


  const proceedToThirdStep = async () => {
    setCartStep("third");
  };
  const submitForm = async (localState) => {
    try {
      await axiosClient.put("/api/shipping-info", {
        name: localState.name,
        phone: localState.phone,
        address: localState.address,
        city: localState.city,
        governorate: localState.governorate,
      }, {skipRedirect: true});
    } catch (err) {
      console.error("Error saving address", err);
      setFormError("حدث خطأ أثناء حفظ بيانات الشحن");
      setTimeout(() => setFormError(null), 3000);
    }
    dispatch({ type: "SET_ALL_FIELDS", payload: localState });
    setEditMode(false);
  }

  const goToPayment = async () => {
    if (editMode) {
      setFormError("يرجى حفظ بيانات الشحن");
      setTimeout(() => setFormError(null), 3000);
      return;
    }
      
    setIsLoading(true);
            
    event({
      action: "begin_checkout",
      params: {
        send_to: process.env.GANALYTICS_ID,
        currency: "EGP",
        value: total,
        items: cart.map(item => ({
          item_id: item.productId || item._id,
          item_name: item.title,
          currency: "EGP",
          price: item.price,
          quantity: item.quantity || 1,
          item_category: item.category,
        })),
      },
    });
      
    try {
      const res = await axiosClient.post("/api/checkout", {
        name: state.name,
        phone: state.phone,
        address: state.address,
        city: state.city,
        governorate: state.governorate,
        cart,
        subtotal,
        shippingCost,
        totalBeforeDiscount,
        promotionIds: appliedPromotions.map(promotion => promotion._id) || [],
        discount: discountAmount,
        total,
        paymentMethod: paymentMethod,
        couponCodeId: appliedCoupon?._id || null,
      }, { skipRedirect: true });

      if (paymentMethod === "Pay on Delivery") {

        // Meta Pixel: Lead
        trackMetaEvent("Lead", {
          content_ids: [
            ...new Set(
              cart.map(item => String(item.productId || item._id))
            ),
          ],
          contents: cart.map(item => ({
            id: String(item.productId || item._id),
            quantity: Number(item.quantity) || 1,
            item_price: Number(item.price),
          })),
          content_type: "product",
          value: Number(total),
          currency: "EGP",
          num_items: cart.reduce(
            (sum, item) => sum + (Number(item.quantity) || 1),
            0
          ),
        });

        window.location.href = `/thank-you?orderNumber=${res.data.orderNumber}`;
        clearCart();

      } else if (res.data.url) {
        window.location.href = res.data.url;
      }

    } catch (error) {
      setFormError("حدث خطأ أثناء معالجة الدفع");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="grid grid-cols-1 lg:max-w-[85%] lg:mx-auto lg:grid-cols-[3fr_2fr] gap-8 p-6">
      {/* Cart Items */}
      <div className="bg-secondary shadow rounded-sm p-6 text-left space-y-6">
        <ErrorBoundary>
          <CheckoutItems products={products} />
        </ErrorBoundary>
      </div>
    
      {/* Checkout Form */}
      <div className="bg-secondary shadow  rounded-sm p-6 space-y-5 text-right">
        <h2 className="text-2xl font-bold mt-0">بيانات الشحن</h2>
        {!editMode ? (
          <div className="space-y-2 border relative rounded-sm p-4">
            <p className="flex gap-2 justify-end"> 
              {state.name} 
              <strong>: الاسم</strong>
            </p>
            <p className="flex gap-2 justify-end">
              {state.phone} 
              <strong> : رقم الهاتف</strong>
            </p>
            <p className="flex gap-2 justify-end">
              {state.address} 
              <strong>: العنوان</strong>
            </p>
            <p className="flex gap-2 justify-end">
              {state.city} 
              <strong>: المدينة</strong>
            </p>
            <p className="flex gap-2 justify-end">
              {state.governorate} 
              <strong>: المحافظة</strong>
            </p>
            <button
              className=" text-blue-600 absolute top-4 left-4 flex justify-center items-center gap-2"
              onClick={() => setEditMode(true)}
            >
             <PencilSimpleLineIcon fontSize={20} /> تعديل 
            </button>
          </div>
        ) : (
          <>
            <ShippingForm
              state={state}
              onSubmit={submitForm}
              shippingOptions={shippingOptions}
            />
          </>
        )}

              
        {/* Totals */}
        {/* <div className="border-y">
          <label className={`flex items-center gap-2 py-4 px-4 border-b rounded-sm ${paymentMethod === "Paymob" ? "bg-neutral-100" : ""}`}>
            <input
              type="radio"
              name="paymentMethod"
              value="Paymob"
              checked={paymentMethod === "Paymob"}
              onChange={() => setPaymentMethod("Paymob")}
            />
            <span>الدفع بالبطاقة</span>
          </label>
          <label className={`flex items-center gap-2 py-4 px-4  rounded-sm ${paymentMethod === "Pay on Delivery" ? "bg-neutral-100"  : ""}`}>
            <input
              type="radio"
              name="paymentMethod"
              value="Pay on Delivery"
              checked={paymentMethod === "Pay on Delivery"}
              onChange={() => setPaymentMethod("Pay on Delivery")}
            />
            <span>الدفع عند الاستلام</span>
          </label>
        </div> */}
        <div className="space-y-3" dir="rtl">
          <div className="flex justify-between text-lg">
            <span>الإجمالي ({cart.length}) منتجات</span>
            <span>{subtotal} EGP</span>
          </div>
          {shippingCost > 0 && (
            <div className="flex justify-between text-lg">
              <span>تكلفة الشحن</span>
              <span>{shippingCost} EGP</span>
            </div>
          )}
          {estimatedDelivery && (
            <div className="flex justify-between text-lg">
              <span>موعد التوصيل المتوقع</span>
              <span>{estimatedDelivery}</span>
            </div>
          )}

          {discountAmount > 0 && (
            <div className="flex justify-between text-lg text-green-600">
              <span>الخصم</span>
              <span>{couponDiscount || discountAmount} EGP -</span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold border-t pt-3">
            <span>الإجمالي</span>
            <span>{total} EGP</span>
          </div>
        </div>
        {formError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
            <span className="block sm:inline">{formError}</span>
          </div>
        )}
        <Button
          variant="primary"
          className={`w-full font-semibold py-3 text-lg `}
          onClick={goToPayment}
          disabled={isLoading}
        >
          {isLoading ? (
            'جاري التحميل...'
            ) : 'إتمام الطلب' 
          }
        </Button>
        <p className="text-sm text-gray-500 mt-2">
          . سيتم التواصل معك عبر واتساب لتأكيد الطلب وموعد التوصيل
        </p>
        <p className="text-sm text-gray-500 mt-1">
          جميع الأسعار تشمل ضريبة القيمة المضافة
        </p>
        <p className="text-sm text-gray-500 mt-1">
          يحق استبدال أو استرجاع المنتجات خلال 7 أيام من تاريخ الاستلام وفقاً لسياسة الاسترجاع الخاصة بنا
        </p>
      </div>
    </div>
  );
}
