import { useState } from 'react';
import {
  PhoneIcon,
  WhatsappLogoIcon ,
  EnvelopeSimpleIcon ,
  FacebookLogoIcon ,
  InstagramLogoIcon ,
  TelegramLogoIcon ,
  TiktokLogoIcon ,
  MapPinIcon ,
  CopySimpleIcon ,
  CheckCircleIcon ,
  ChecksIcon ,
  ShoppingCartIcon ,
  CaretDownIcon,
  CaretUpIcon 
} from '@phosphor-icons/react';
import Head from 'next/head';
import { PuffLoader } from 'react-spinners';
import { toast } from 'sonner';
import axiosClient from '@/lib/axiosClient';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showWhyUs, setShowWhyUs] = useState(false);
  
  const onSubmit = async (e) => {
      e.preventDefault();
      if (!e.target.phone.value) {
          toast.error('برجاء إدخال رقم الهاتف');
          return;
      }
      setLoading(true);
      try {
          const response = await axiosClient.post("/api/subscribe", {
              phone: e.target.phone.value,   
          },{ skipRedirect: true });
          if (response.status === 201) {
              toast.success("تم الإشتراك بنجاح");
              e.target.reset();
          }
      } catch (error) {
          toast.error("حدث خطأ أثناء الإشتراك، يرجى المحاولة مرة أخرى");
      } finally {
          setLoading(false);
      }
  }
  return (
    <>
      <Head>
        <title>Contact Us | Venus Outlet</title>
        <meta
          name="description"
          content="Contact Venus Outlet for inquiries, complaints, or collaboration. Visit our branches in Mansoura and Alexandria."
        />
        <meta property="og:title" content="Contact Us | Venus Outlet" />
        <meta
          property="og:description"
          content="Contact Venus Outlet for inquiries, complaints, or collaboration. Visit our branches in Mansoura and Alexandria."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://venusoutlet.net/ContactUs" />
        <meta property="og:image" content="https://venusoutlet.net/og-image.jpg" />
        <meta property="og:locale" content="en_US" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="bg-gray-50 min-h-screen py-10 px-4">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-6 md:p-10">
          <h1 className="text-4xl font-extrabold text-center mb-10 text-gray-900">
            Contact Us
          </h1>

          <div className="flex flex-col gap-4">
            <LinkPhoneWithCopy phone="+20 11 47111094" fontSize={32} />
            <LinkPhoneWithCopy phone="+20 50 2385877" fontSize={32} />
            <LinkButton
              icon={<WhatsappLogoIcon className="bg-green-500 rounded-full text-white p-0.5"  fontSize={31} />}
              label="Chat with us on WhatsApp"
              href="https://wa.me/201147111094"
            />
            <div dir="rtl" className="text-center rounded-xl border border-gray-200 shadow-md w-full px-6 py-4">
              <h3 className="text-lg font-bold">Subscribe to Our Updates</h3>
              <p className="text-sm text-neutral-500">Get the latest offers and updates</p>
              <form
                onSubmit={ (e) => {onSubmit(e)}}
                className="flex mt-3"
              >
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  className="flex-[3] p-2 rounded-r-lg border border-neutral-300 focus:outline-none text-left"
                />
                <button type="submit" className="bg-neutral-500 flex-[1] flex items-center justify-center hover:bg-neutral-600 transition text-secondary px-4 py-2 rounded-l-lg">
                  {loading ? (<PuffLoader color="#fff" size={20} />) : 'Subscribe'}
                </button>
              </form>
            </div>
            <LinkButton
              icon={<ShoppingCartIcon sx={{ fontSize: 30 }} className="text-red-500" fontSize={32} />}
              label="Shopping Online"
              href="/"
            />
            <LinkButton
              icon={<FacebookLogoIcon className=" rounded-full bg-blue-800 text-white" weight='bold' fontSize={32} />}
              label="فيسبوك"
              href="https://www.facebook.com/venusegypt2017"
            />
            <LinkButton
              icon={<InstagramLogoIcon className="text-pink-500" fontSize={32} />}
              label="انستجرام"
              href="https://www.instagram.com/venus.outlet.egypt"
            />
            <LinkButton
              icon={<TelegramLogoIcon className="text-blue-400" fontSize={32} />}
              label="تليجرام"
              href="https://t.me/venus_mansoura"
            />
            <LinkButton
              icon={<TiktokLogoIcon className="text-black" fontSize={32} />}
              label="تيك توك"
              href="https://www.tiktok.com/@venus.outlet"
            />
            <LinkButton
              icon={<EnvelopeSimpleIcon className="text-red-500" fontSize={32} />}
              label="support@venusoutlet.net"
              href="mailto:support@venusoutlet.net"
            />

            <button
              onClick={() => setShowWhyUs(true)}
              className="w-full flex justify-center items-center gap-3 px-6 py-4 text-lg font-bold text-center rounded-xl border border-gray-200 shadow-md bg-white text-gray-900 
                transition-all duration-200 ease-in-out 
                hover:bg-blue-50 hover:text-blue-800 hover:shadow-lg 
                active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-300 
                cursor-pointer"
            >
              <span className="text-xl text-indigo-700">Why Us</span>
            </button>

            <ExpandableAddressButton
              icon={<MapPinIcon className="text-purple-600" fontSize={32} />}
              label="Mansoura Branch"
              address="شارع السجن من شارع عبد السلام عارف من ناحيه مستشفى العرب"
              mapLink="https://maps.app.goo.gl/H3Nu1c9jMHroNZzq7"
              iframe={`<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3418.589655770775!2d31.38682958350123!3d31.03768040853047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14f79dc597e897b7%3A0xad959dc5eb2c0ea9!2sVenus%20Outlet!5e0!3m2!1sen!2seg!4v1746143714721!5m2!1sen!2seg" width="100%" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`}
            />
            <ExpandableAddressButton
              icon={<MapPinIcon className="text-purple-600" fontSize={32} />}
              label="Alexandria Branch"
              address="العجمي منتصف شارع البيطاش اول شارع السماليهي واحد"
              mapLink="https://maps.app.goo.gl/7oaHxwSdeapz3tBBA"
              iframe={`<iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d213.47146898974728!2d29.7853313!3d31.1224175!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14f5952c5b1294eb%3A0x91a84efc9cc653ee!2s4QFP%2B354%2C%20Abnaa%20Al%20Samaleme%2C%20Al%20Beitash%20Gharb%2C%20Dekhela%2C%20Alexandria%20Governorate%205314540!5e0!3m2!1sen!2seg!4v1746143584589!5m2!1sen!2seg" width="100%" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`}
            />
          </div>
        </div>
      </main>
      {showWhyUs && (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 relative text-left">
            <button
              onClick={() => setShowWhyUs(false)}
              className="absolute top-4 left-4 text-gray-500 hover:text-red-500 text-xl"
              aria-label="Close"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-indigo-700 mb-4">Why Us?</h2>
            <p className="text-gray-800 leading-loose whitespace-pre-line text-lg">
              In Venus Outlet, we are more than just a clothing store — we are your preferred destination for elegance, quality, and affordable pricing.
              {"\n\n"}We offer distinctive collections of women&#39;s, men&#39;s, and children&#39;s apparel, designed to suit every taste and occasion.
              {"\n\n"}We believe that everyone deserves to look their best without breaking the bank, which is why we strive to combine high quality with competitive prices in every item we offer.
              {"\n\n"}We serve our customers through our distinguished branches, as well as our online store that provides a convenient and secure shopping experience from anywhere at any time.
              {"\n\n"}Welcome to Venus — where elegance starts at a price that suits you.
            </p>
          </div>
        </div>
      )}

    </>
  );
}

function LinkButton({ icon, label, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex justify-center items-center gap-3 px-6 py-4 text-lg font-bold text-center rounded-xl border border-gray-200 shadow-md bg-white text-gray-900 
        transition-all duration-200 ease-in-out 
        hover:bg-blue-50 hover:text-blue-800 hover:shadow-lg 
        active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-300 
        cursor-pointer"
    >
      <div className="text-2xl">{icon}</div>
      <span>{label}</span>
    </a>
  );
}

function LinkPhoneWithCopy({ phone }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.preventDefault();
    await navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <a
      href={`tel:${phone}`}
      className="w-full flex justify-between items-center px-6 py-4 text-lg font-bold text-center rounded-xl border border-gray-200 shadow-md bg-white text-gray-900 
        transition-all duration-200 ease-in-out 
        hover:bg-blue-50 hover:text-blue-800 hover:shadow-lg 
        active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-300 
        cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <PhoneIcon className="text-blue-600 text-2xl" />
        <span dir='ltr'>{phone}</span>
      </div>

      <button
        onClick={handleCopy}
        className="text-gray-500 hover:text-green-600 p-4 focus:outline-none"
        title="نسخ الرقم"
      >
        {copied ? (
            <ChecksIcon fontSize={24} color='green' />
        ) : (
          <CopySimpleIcon fontSize={24} />
        )}
      </button>
    </a>
  );
}

function ExpandableAddressButton({ icon, label, address, mapLink, iframe }) {
  const [expanded, setExpanded] = useState(false);
  const toggle = () => setExpanded(!expanded);

  return (
    <div className="w-full">
      <button
        onClick={toggle}
        className="w-full flex justify-between items-center px-6 py-4 text-lg font-bold rounded-xl border border-gray-200 shadow-md bg-white text-gray-900
          transition-all duration-200 ease-in-out
          hover:bg-blue-50 hover:text-blue-800 hover:shadow-lg
          active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-300
          cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="text-2xl">{icon}</div>
          <span>{label}</span>
        </div>
        {expanded ? <CaretUpIcon fontSize="small" /> : <CaretDownIcon fontSize="small" />}
      </button>

      {expanded && (
        <div className="bg-gray-50 rounded-xl mt-2 p-4 border text-left text-sm leading-relaxed">
          <p className="mb-2 text-xl text-gray-800">{address}</p>
          <a
            href={mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline font-medium mb-4 block"
          >
            فتح الخريطة
          </a>

          {iframe && (
            <div className="mt-4 w-full overflow-hidden rounded-xl">
              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  src={iframe.match(/src="([^"]+)"/)?.[1] || ''}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute top-0 left-0 w-full h-full border-0 rounded-xl"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
