// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import api from "../services/axios";
// import { useAuth } from "../context/AuthContext";
// import {
//   MapPin,
//   Clock,
//   ShieldCheck,
//   MessageCircle,
//   Phone,
//   Heart,
//   ChevronRight,
//   Share2,
// } from "lucide-react";
// import { CircularProgress } from "@mui/material";

// const ListingDetails = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user, setUser } = useAuth();
//   const [listing, setListing] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [activeImage, setActiveImage] = useState(0);
//   const [isFavorite, setIsFavorite] = useState(false);
//   const [favLoading, setFavLoading] = useState(false);

//   const IMG_URL = "http://localhost:5000/uploads/";

//   useEffect(() => {
//     window.scrollTo(0, 0);
//     api.get(`/listings/${id}`).then((res) => {
//       setListing(res.data.data);
//       setLoading(false);
//     });
//   }, [id]);

//   useEffect(() => {
//     if (user && listing) {
//       const favorites = user.favorites || [];
//       setIsFavorite(favorites.includes(listing._id));
//     }
//   }, [user, listing]);

//   const handleFavorite = async () => {
//     if (!user) return alert("سجل دخولك أولاً");
//     setFavLoading(true);
//     try {
//       const res = await api.post(`users/favorites/${listing._id}`);
//       if (res.data.success) {
//         setIsFavorite(!isFavorite);
//         setUser({ ...user, favorites: res.data.data });
//       }
//     } catch (err) {
//       console.error(err);
//     }
//     setFavLoading(false);
//   };

//   const handleStartChat = () => {
//     if (!user) {
//       alert("سجل دخولك أولاً");
//       navigate("/login");
//       return;
//     }

//     const receiverId =
//       typeof listing?.userId === "object"
//         ? listing.userId?._id
//         : listing?.userId;
//     const receiverName =
//       typeof listing?.userId === "object" ? listing.userId?.name : "المستخدم";

//     if (!receiverId) {
//       alert("لا توجد معلومات للمحادثة لهذا الإعلان");
//       return;
//     }

//     navigate(
//       `/chat?user=${receiverId}&name=${encodeURIComponent(receiverName || "المستخدم")}`,
//     );
//   };

//   if (loading || !listing)
//     return (
//       <div className="flex justify-center py-20">
//         {/* تغيير لون مؤشر التحميل للأحمر */}
//         <CircularProgress sx={{ color: "#dc2626" }} />
//       </div>
//     );

//   return (
//     <div
//       className="min-h-screen bg-white md:bg-transparent animate-in fade-in duration-500"
//       dir="rtl"
//     >
//       {/* Mobile Floating Top Bar */}
//       <div className="md:hidden fixed top-0 left-0 right-0 z-50 p-4 flex justify-between pointer-events-none">
//         <button
//           onClick={() => navigate(-1)}
//           className="pointer-events-auto bg-white/90 backdrop-blur p-2 rounded-full shadow-lg"
//         >
//           <ChevronRight />
//         </button>
//         <div className="flex gap-2 pointer-events-auto">
//           <button className="bg-white/90 p-2 rounded-full shadow-lg">
//             <Share2 size={20} />
//           </button>
//           <button
//             onClick={handleFavorite}
//             className="bg-white/90 p-2 rounded-full shadow-lg"
//           >
//             <Heart className={isFavorite ? "fill-[#dc2626] text-[#dc2626]" : ""} />
//           </button>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
//         {/* Images Section */}
//         <div className="lg:col-span-7 space-y-4">
//           <div className="relative aspect-[4/3] md:rounded-[2.5rem] overflow-hidden bg-gray-100 group shadow-xl">
//             <img
//               src={
//                 listing.images[activeImage]?.startsWith("http")
//                   ? listing.images[activeImage]
//                   : `${IMG_URL}${listing.images[activeImage]}`
//               }
//               className="w-full h-full object-cover"
//               alt=""
//             />
//             <button
//               onClick={handleFavorite}
//               className="hidden md:block absolute top-6 left-6 p-4 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl transition-transform active:scale-90"
//             >
//               <Heart
//                 className={
//                   isFavorite ? "fill-[#dc2626] text-[#dc2626]" : "text-gray-600"
//                 }
//               />
//             </button>
//           </div>
//           <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 md:px-0">
//             {listing.images.map((img, idx) => (
//               <button
//                 key={idx}
//                 onClick={() => setActiveImage(idx)}
//                 className={`w-20 h-20 flex-shrink-0 rounded-2xl overflow-hidden border-2 transition-all ${activeImage === idx ? "border-[#dc2626] scale-105" : "border-transparent opacity-60"}`}
//               >
//                 <img
//                   src={img.startsWith("http") ? img : `${IMG_URL}${img}`}
//                   className="w-full h-full object-cover"
//                   alt=""
//                 />
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Content Section */}
//         <div className="lg:col-span-5 px-5 md:px-0 pb-32 md:pb-0 space-y-6">
//           <div className="bg-white p-8 md:rounded-[2.5rem] shadow-sm border border-gray-50">
//             <div className="flex items-center gap-2 mb-4">
//               {/* تـاغ القسم باللون الأحمر */}
//               <span className="bg-red-50 text-[#dc2626] text-[10px] font-black px-3 py-1 rounded-lg uppercase">
//                 {listing.category?.name}
//               </span>
//             </div>
//             <div className="flex items-baseline gap-2 mb-4">
//               <span className="text-5xl font-black text-gray-900">
//                 {listing.price.toLocaleString()}
//               </span>
//               <span className="text-gray-400 font-bold">ريال</span>
//             </div>
//             <h1 className="text-3xl font-bold text-gray-900 leading-tight mb-6">
//               {listing.title}
//             </h1>
//             <div className="flex gap-4 py-6 border-y border-gray-50 text-gray-500 text-sm">
//               <div className="flex items-center gap-1">
//                 <MapPin size={16} /> {listing.location}
//               </div>
//               <div className="flex items-center gap-1">
//                 <Clock size={16} /> قبل يومين
//               </div>
//             </div>
//             <p className="py-6 text-gray-600 leading-relaxed text-lg">
//               {listing.description}
//             </p>
//             <div className="hidden md:grid grid-cols-2 gap-4">
//               {/* زر الدردشة بالأحمر مع ظل أحمر */}
//               <button
//                 onClick={handleStartChat}
//                 className="bg-[#dc2626] hover:bg-red-700 text-white font-black py-4 rounded-2xl flex justify-center gap-2 shadow-lg shadow-red-100 transition-all"
//               >
//                 <MessageCircle /> دردشة
//               </button>
//               <button className="bg-gray-900 hover:bg-black text-white font-black py-4 rounded-2xl flex justify-center gap-2 shadow-lg shadow-gray-200 transition-all">
//                 <Phone /> اتصال
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Bottom Bar */}
//       <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 z-50 shadow-2xl">
//         <button className="bg-gray-100 p-4 rounded-2xl">
//           <Phone />
//         </button>
//         {/* زر التواصل في الموبايل بالأحمر */}
//         <button
//           onClick={handleStartChat}
//           className="flex-1 bg-[#dc2626] text-white font-black py-4 rounded-2xl flex justify-center gap-2"
//         >
//           تواصل الآن
//         </button>
//       </div>
//     </div>
//   );
// };
// export default ListingDetails;

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import {
  MapPin,
  Clock,
  MessageCircle,
  Phone,
  Heart,
  Share2,
  ImageOff,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  User,
} from "lucide-react";
import { CircularProgress } from "@mui/material";
import { useLanguage } from "../context/LanguageContext";
import { getCategoryName } from "../utils/category";
import { resolveImageUrl } from "../utils/imageUrl";
import { getApiErrorMessage } from "../utils/apiError";
import { getAnimalTypeLabel } from "../constants/petAttributes";
import { getConditionLabelKey } from "../constants/listingConditions";
import { getListingLocationLabel } from "../constants/saudiCities";
import { formatCoordinates } from "../utils/locationDetails";
import {
  PRICING_MODELS,
  formatMinorToSar,
  formatPricingDate,
  getPricingModelLabelKey,
} from "../utils/pricing";
import { isListingOwner } from "../utils/listingOwnership";
import { getListingSellerPhone } from "../utils/sellerPhone";
import SellerVerificationBadge from "../components/ListingComponents/SellerVerificationBadge";

const ListingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { direction, language, t } = useLanguage();
  const viewerId = user?._id || user?.id || null;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    let active = true;
    const loadListing = async () => {
      await Promise.resolve();
      if (!active) return;
      window.scrollTo(0, 0);
      setLoading(true);
      setListing(null);
      setActiveImage(0);
      setFailedImages({});
      setIsViewerOpen(false);
      setZoom(1);
      setIsFavorite(false);
      try {
        const res = await api.get(`/listings/${id}`);
        if (!active) return;
        setListing(res.data?.data || null);
      } catch {
        if (!active) return;
        setListing(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadListing();
    return () => {
      active = false;
    };
  }, [id, viewerId]);

  useEffect(() => {
    if (!isViewerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsViewerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isViewerOpen]);

  useEffect(() => {
    if (user && listing) {
      setIsFavorite((user.favorites || []).includes(listing._id));
    } else {
      setIsFavorite(false);
    }
  }, [user, listing]);

  const handleFavorite = async () => {
    if (!user) return alert(t("loginRequired"));
    try {
      const res = await api.post(`users/favorites/${listing._id}`);
      if (res.data.success) {
        setIsFavorite(!isFavorite);
        setUser({ ...user, favorites: res.data.data });
      }
    } catch (err) {
      alert(getApiErrorMessage(err, t, "favoriteUpdateError"));
    }
  };

  const handleStartChat = () => {
    if (!user) return navigate("/login");
    const receiverId =
      typeof listing?.userId === "object"
        ? listing.userId?._id
        : listing?.userId;
    const receiverName =
      typeof listing?.userId === "object" ? listing.userId?.name : t("user");
    if (!receiverId) return alert(t("chatUnavailable"));
    navigate(
      `/chat?user=${receiverId}&name=${encodeURIComponent(receiverName)}`,
    );
  };

  const listingIsStale =
    Boolean(listing?._id) && String(listing._id) !== String(id);

  if (loading || listingIsStale)
    return (
      <div className="flex justify-center py-20">
        <CircularProgress sx={{ color: "#dc2626" }} />
      </div>
    );

  if (!listing) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <ImageOff size={40} className="text-slate-300" />
        <p className="text-sm font-bold text-slate-600">
          {t("listingFetchError")}
        </p>
        <button
          type="button"
          onClick={() => navigate("/listings")}
          className="rounded-xl bg-[#dc2626] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-700"
        >
          {t("browseListings")}
        </button>
      </div>
    );
  }

  const images = (Array.isArray(listing.images) ? listing.images : []).filter(
    Boolean,
  );
  const currentIndex = activeImage < images.length ? activeImage : 0;
  const currentImage = images[currentIndex];
  const currentImageUrl = resolveImageUrl(currentImage);
  const currentImageFailed = Boolean(
    currentImage && failedImages[currentImage],
  );
  const markImageFailed = (image) =>
    setFailedImages((prev) => ({ ...prev, [image]: true }));

  const ownerViewingListing =
    isListingOwner(listing, user) &&
    (!listing._id || String(listing._id) === String(id));
  const ownerName =
    listing.userId && typeof listing.userId === "object"
      ? listing.userId.name || t("user")
      : t("user");
  const sellerPhone = getListingSellerPhone(listing);
  const openViewer = () => {
    if (!currentImageUrl || currentImageFailed) return;
    setZoom(1);
    setIsViewerOpen(true);
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
    setZoom(1);
  };

  return (
    <div className="min-h-screen bg-white md:bg-transparent" dir={direction}>
      <div className="max-w-7xl mx-auto md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-0 md:gap-8">
        {/* Images Section */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative w-full h-[min(70vh,420px)] md:h-[520px] md:rounded-[2.5rem] overflow-hidden bg-slate-100 shadow-sm md:shadow-xl flex items-center justify-center">
            {currentImageUrl && !currentImageFailed ? (
              <>
                <button
                  type="button"
                  onClick={openViewer}
                  className="group w-full h-full flex items-center justify-center p-2 md:p-4 cursor-zoom-in"
                  aria-label={t("viewFullImage")}
                >
                  <img
                    src={currentImageUrl}
                    className="max-w-full max-h-full w-auto h-auto object-contain object-center transition-transform duration-300 group-hover:scale-[1.02]"
                    alt={listing.title || ""}
                    onError={() => markImageFailed(currentImage)}
                  />
                </button>
                <div className="absolute top-4 left-4 flex gap-2 z-10">
                  <button
                    type="button"
                    onClick={handleFavorite}
                    className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg transition-transform active:scale-90"
                    aria-label={t("favorite")}
                  >
                    <Heart
                      size={20}
                      className={
                        isFavorite
                          ? "fill-[#dc2626] text-[#dc2626]"
                          : "text-gray-600"
                      }
                    />
                  </button>
                  <button
                    type="button"
                    className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg"
                    aria-label={t("share")}
                  >
                    <Share2 size={20} className="text-gray-600" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={openViewer}
                  className="absolute bottom-4 end-4 p-3 bg-white/85 backdrop-blur-md rounded-2xl shadow-lg hover:bg-white transition-colors z-10"
                  aria-label={t("viewFullImage")}
                >
                  <Maximize2 size={18} className="text-gray-700" />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 text-slate-400 px-6 text-center">
                <ImageOff size={44} />
                <span className="text-sm font-bold">
                  {t("imageUnavailable")}
                </span>
              </div>
            )}
            {currentImageFailed && (
              <div className="absolute top-4 left-4 flex gap-2 z-10">
                <button
                  type="button"
                  onClick={handleFavorite}
                  className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg transition-transform active:scale-90"
                  aria-label={t("favorite")}
                >
                  <Heart
                    size={20}
                    className={
                      isFavorite
                        ? "fill-[#dc2626] text-[#dc2626]"
                        : "text-gray-600"
                    }
                  />
                </button>
              </div>
            )}
          </div>
          {images.length > 0 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 md:px-0 py-2">
              {images.map((img, idx) => {
                const thumbUrl = resolveImageUrl(img);
                const thumbFailed = Boolean(failedImages[img]);
                return (
                  <button
                    type="button"
                    key={`${img}-${idx}`}
                    onClick={() => setActiveImage(idx)}
                    className={`w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 bg-slate-100 flex items-center justify-center transition-all ${
                      currentIndex === idx
                        ? "border-[#dc2626] scale-105"
                        : "border-transparent opacity-60 hover:opacity-90"
                    }`}
                    aria-label={`${t("image")} ${idx + 1}`}
                  >
                    {thumbUrl && !thumbFailed ? (
                      <img
                        src={thumbUrl}
                        className="w-full h-full object-contain object-center"
                        alt=""
                        onError={() => markImageFailed(img)}
                      />
                    ) : (
                      <ImageOff size={18} className="text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="lg:col-span-5 px-4 md:px-0 pb-32 md:pb-0">
          <div className="bg-white p-4 md:p-8 md:rounded-[2.5rem] md:shadow-sm border-gray-50">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-red-50 text-[#dc2626] text-[10px] font-black px-3 py-1 rounded-lg">
                {getCategoryName(listing.category, language)}
              </span>
              <div className="flex items-center gap-1 text-gray-400 text-xs">
                <Clock size={14} /> {t("listingAge")}
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-4xl md:text-5xl font-black text-gray-900">
                {listing.price.toLocaleString()}
              </span>
              <span className="text-gray-400 font-bold">{t("currency")}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              {listing.title}
            </h1>
            <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-gray-100 bg-gray-50/70 px-3.5 py-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-red-50 text-[#dc2626]">
                <User size={16} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-gray-400">
                    {t("sellerLabel")}
                  </span>
                  <span className="truncate text-sm font-bold text-gray-800">
                    {ownerName}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <SellerVerificationBadge listing={listing} />
                  {sellerPhone ? (
                    <a
                      href={`tel:${sellerPhone}`}
                      title={`${t("callSeller")}: ${sellerPhone}`}
                      aria-label={`${t("callSeller")}: ${sellerPhone}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold leading-none text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                      <Phone size={12} aria-hidden="true" />
                      <span>{t("sellerPhoneLabel")}:</span>
                      <span dir="ltr" className="tabular-nums">
                        {sellerPhone}
                      </span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold leading-none text-slate-400">
                      <Phone size={12} aria-hidden="true" />
                      {t("phoneUnavailable")}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {ownerViewingListing && listing.pricingModel && (
              <div className="mb-5 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs font-semibold text-slate-600">
                <p className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-500">
                    {t("pricingDetailsTitle")}
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 font-black text-[#dc2626]">
                    {t(getPricingModelLabelKey(listing.pricingModel))}
                  </span>
                </p>
                {listing.pricingModel === PRICING_MODELS.PREPAID && (
                  <div className="mt-2 space-y-1">
                    <p>{t("pricingDetailsPrepaidActive")}</p>
                    {listing.prepaidPricing && (
                      <p className="text-[11px] text-slate-500">
                        {t("pricingPrepaidTotal")}:{" "}
                        <span dir="ltr" className="font-bold">
                          {formatMinorToSar(
                            Number(listing.prepaidPricing.totalAmountMinor),
                          )}{" "}
                          {t("currency")}
                        </span>{" "}
                        ({t("pricingPrepaidBase")}{" "}
                        {formatMinorToSar(
                          Number(listing.prepaidPricing.baseAmountMinor),
                        )}{" "}
                        + {t("pricingPrepaidVat")}{" "}
                        {formatMinorToSar(
                          Number(listing.prepaidPricing.vatAmountMinor),
                        )})
                      </p>
                    )}
                    {listing.expiresAt && (
                      <p className="text-[11px] text-slate-500">
                        {t("pricingExpiresAt")}:{" "}
                        {formatPricingDate(listing.expiresAt, language)}
                      </p>
                    )}
                  </div>
                )}
                {listing.pricingModel === PRICING_MODELS.POST_SALE_COMMISSION && (
                  <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                    {t("pricingDetailsPostSale")}
                  </p>
                )}
              </div>
            )}
            {(getListingLocationLabel(listing, language) ||
              listing.detailedAddress ||
              formatCoordinates(listing.coordinates)) && (
              <div className="space-y-2 text-gray-500 text-sm mb-6">
                {getListingLocationLabel(listing, language) && (
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-[#dc2626]" />{" "}
                    {getListingLocationLabel(listing, language)}
                  </div>
                )}
                {listing.detailedAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin
                      size={16}
                      className="mt-0.5 flex-shrink-0 text-[#dc2626]"
                    />
                    <span className="break-words">{listing.detailedAddress}</span>
                  </div>
                )}
                {formatCoordinates(listing.coordinates) && (
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>{t("coordinates")}:</span>
                    <span dir="ltr">
                      {formatCoordinates(listing.coordinates)}
                    </span>
                  </div>
                )}
              </div>
            )}
            {(listing.animalType || listing.condition) && (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {listing.animalType && (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-[#dc2626]">
                    <span>{t("animalType")}:</span>
                    <span>
                      {getAnimalTypeLabel(listing.animalType, language)}
                    </span>
                  </div>
                )}
                {listing.condition && (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-[#dc2626]">
                    <span>
                      {t(listing.animalType ? "petCondition" : "condition")}:
                    </span>
                    <span>
                      {t(getConditionLabelKey(listing.condition)) ||
                        listing.condition}
                    </span>
                  </div>
                )}
              </div>
            )}
            <div className="h-[1px] bg-gray-100 w-full mb-6"></div>
            <h3 className="font-bold text-gray-900 mb-2">
              {t("listingDescription")}
            </h3>
            <p className="text-gray-600 leading-relaxed text-md md:text-lg mb-8">
              {listing.description}
            </p>

            {/* Desktop Only Buttons */}
            <div className="hidden md:grid grid-cols-2 gap-4">
              <button
                onClick={handleStartChat}
                className="bg-[#dc2626] text-white font-black py-4 rounded-2xl flex justify-center gap-2 shadow-lg shadow-red-100 transition-all hover:bg-red-700"
              >
                <MessageCircle /> {t("chat")}
              </button>
              {sellerPhone ? (
                <a
                  href={`tel:${sellerPhone}`}
                  aria-label={`${t("callSeller")}: ${sellerPhone}`}
                  className="bg-gray-900 text-white font-black py-4 rounded-2xl flex justify-center items-center gap-2 shadow-lg shadow-gray-200 transition-all hover:bg-black"
                >
                  <Phone aria-hidden="true" /> {t("call")}
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title={t("phoneUnavailable")}
                  aria-label={t("phoneUnavailable")}
                  className="bg-gray-100 text-gray-400 font-black py-4 rounded-2xl flex justify-center items-center gap-2 cursor-not-allowed"
                >
                  <Phone aria-hidden="true" /> {t("call")}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {isViewerOpen && currentImageUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={t("viewFullImage")}
          dir={direction}
        >
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm font-bold">
              {t("image")} {currentIndex + 1} / {images.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40"
                aria-label={t("zoomOut")}
                disabled={zoom <= 1}
              >
                <ZoomOut size={20} />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40"
                aria-label={t("zoomIn")}
                disabled={zoom >= 2.5}
              >
                <ZoomIn size={20} />
              </button>
              <button
                type="button"
                onClick={closeViewer}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
                aria-label={t("close")}
              >
                <X size={20} />
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-auto flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeViewer();
            }}
          >
            <img
              src={currentImageUrl}
              alt={listing.title || ""}
              className="max-w-full max-h-full object-contain object-center rounded-lg shadow-2xl transition-transform duration-200"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
                maxHeight: "calc(100vh - 96px)",
                maxWidth: "calc(100vw - 32px)",
              }}
            />
          </div>
        </div>
      )}

      {/* Mobile Floating Bottom Bar - يظهر بشكل منفصل عن منيو الموقع */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 z-[60] shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        {sellerPhone ? (
          <a
            href={`tel:${sellerPhone}`}
            aria-label={`${t("callSeller")}: ${sellerPhone}`}
            title={`${t("callSeller")}: ${sellerPhone}`}
            className="bg-gray-100 p-4 rounded-2xl text-gray-700 flex items-center justify-center"
          >
            <Phone aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-label={t("phoneUnavailable")}
            title={t("phoneUnavailable")}
            className="bg-gray-50 p-4 rounded-2xl text-gray-300 cursor-not-allowed"
          >
            <Phone aria-hidden="true" />
          </button>
        )}
        <button
          onClick={handleStartChat}
          className="flex-1 bg-[#dc2626] text-white font-black py-4 rounded-2xl flex justify-center gap-2 shadow-lg shadow-red-100 active:scale-95 transition-transform"
        >
          <MessageCircle /> {t("contactNow")}
        </button>
      </div>
    </div>
  );
};
export default ListingDetails;
