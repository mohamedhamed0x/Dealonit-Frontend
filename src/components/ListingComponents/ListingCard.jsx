import React, { useState, useEffect } from "react";
import {
  MapPin,
  Clock,
  User,
  Heart,
  Sparkles,
  Camera,
  Eye,
  Tag,
  Phone,
  MessageCircle,
} from "lucide-react";
import api from "../../services/axios";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getCategoryName } from "../../utils/category";
import { resolveImageUrl } from "../../utils/imageUrl";
import { getListingLocationLabel } from "../../constants/saudiCities";
import { getConditionLabelKey } from "../../constants/listingConditions";
import { getListingSellerPhone, getSellerTelHref } from "../../utils/sellerPhone";
import SellerVerificationBadge from "./SellerVerificationBadge";

const ListingCard = ({
  listing,
  onClick,
  viewMode = "list",
  onFavoriteToggle,
}) => {
  const { user, setUser } = useAuth();
  const { t, direction, language } = useLanguage();
  const isRTL = direction === "rtl";
  const categoryName = getCategoryName(listing.category, language);
  const sellerPhone = getListingSellerPhone(listing);
  const sellerTelHref = getSellerTelHref(sellerPhone);

  // فحص ذكي لمعرفة هل الإعلان موجود في مفضلة المستخدم الحالية
  const checkIfFavorited = () => {
    if (listing?.isFavorited || listing?.isFavorite) return true;
    if (!user?.favorites || !Array.isArray(user.favorites)) return false;
    return user.favorites.some((fav) => {
      if (!fav) return false;
      if (typeof fav === "string") return fav === listing?._id;
      return fav._id === listing?._id;
    });
  };

  const [isLiked, setIsLiked] = useState(checkIfFavorited);
  const [loadingFavorite, setLoadingFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  // تحديث حالة القلب تلقائياً إذا تغير المستخدم أو قائمة المفضلة
  useEffect(() => {
    setIsLiked(checkIfFavorited());
  }, [
    user?.favorites,
    listing?._id,
    listing?.isFavorited,
    listing?.isFavorite,
  ]);

  // دالة مساعدة لترجمة النصوص مع وجود بديل افتراضي ذكي
  const translate = (key, arText, enText) => {
    const val = t(key);
    if (val && val !== key) return val;
    return isRTL ? arText : enText;
  };

  const callSellerLabel = translate(
    "callSeller",
    "اتصال بالبائع",
    "Call seller",
  );

  // تجهيز رابط الصورة الأساسية مع صورة بديلة في حال الفقدان
  const firstImage = listing?.images?.[0];
  const imageSrc =
    !imageError && firstImage
      ? resolveImageUrl(firstImage)
      : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300' fill='%23f1f5f9'%3E%3Crect width='400' height='300' fill='%23f1f5f9'/%3E%3Cpath d='M170 130a20 20 0 1040 0 20 20 0 00-40 0zm-30 60l25-33 20 25 35-46 40 54H140z' fill='%23cbd5e1'/%3E%3C/svg%3E";

  // التنسيق المالي للسعر
  const formattedPrice = Number(listing?.price || 0).toLocaleString(
    isRTL ? "ar-EG" : "en-US",
  );

  // معالجة الضغط على زر المفضلة وإرسال الـ API
  const handleLikeToggle = async (e) => {
    e.stopPropagation();

    // التحقق من تسجيل الدخول
    if (!user) {
      alert(
        t("loginRequired") ||
          translate(
            "loginRequired",
            "يرجى تسجيل الدخول أولاً لحفظ الإعلان في المفضلة",
            "Please log in first to save this listing",
          ),
      );
      return;
    }

    if (loadingFavorite || !listing?._id) return;

    try {
      setLoadingFavorite(true);
      const res = await api.post(`users/favorites/${listing._id}`);

      if (res.data && res.data.success) {
        const nextLikedState = !isLiked;
        setIsLiked(nextLikedState);

        // تحديث مفضلة المستخدم في الـ AuthContext
        if (setUser && res.data.data) {
          setUser({ ...user, favorites: res.data.data });
        }

        // إشعار المكون الأب إذا تم تمرير دالة رد نداء
        if (onFavoriteToggle) {
          onFavoriteToggle(listing._id, nextLikedState);
        }
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
    } finally {
      setLoadingFavorite(false);
    }
  };

  /* -------------------------------------------------------------
     الوضع الأول: عرض الشبكة (Grid View)
  ------------------------------------------------------------- */
  if (viewMode === "grid") {
    return (
      <div
        onClick={onClick}
        className="group bg-white rounded-2xl border border-slate-100 hover:border-red-200/80 shadow-sm hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 flex flex-col overflow-hidden cursor-pointer relative"
      >
        {/* حاوية الصورة */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          <img
            src={imageSrc}
            alt={listing.title}
            onError={() => setImageError(true)}
            className="h-full w-full object-contain object-center"
            loading="lazy"
          />

          {/* تظليل ناعم لحماية قراءة الشارات */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

          {/* الشارات العلوية (مميز / عدد الصور / التصنيف) */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-10">
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* إعلان مميز (isFeatured) */}
              {(listing.isFeatured || listing.featured) && (
                <span className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                  <Sparkles size={12} className="animate-pulse" />
                  {translate("featured", "مميز", "Featured")}
                </span>
              )}

              {/* التصنيف */}
              {categoryName && (
                <span className="bg-white/90 backdrop-blur-md text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {categoryName}
                </span>
              )}
            </div>

            {/* زر المفضلة */}
            <button
              type="button"
              onClick={handleLikeToggle}
              disabled={loadingFavorite}
              className={`w-8 h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-md flex items-center justify-center text-slate-600 hover:text-red-600 shadow-sm transition-transform active:scale-90 ${
                loadingFavorite ? "opacity-75 cursor-wait" : ""
              }`}
              title={translate("saveListing", "حفظ الإعلان", "Save Listing")}
            >
              <Heart
                size={16}
                className={
                  isLiked ? "fill-red-600 text-red-600" : "transition-colors"
                }
              />
            </button>
          </div>

          {/* الشارات السفلية فوق الصورة */}
          <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between z-10 text-white text-[11px]">
            {/* مؤشر عدد الصور */}
            {listing.images?.length > 1 && (
              <span className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md font-medium">
                <Camera size={12} />
                {listing.images.length}
              </span>
            )}

            {/* حالة السلعة (condition) */}
            {listing.condition && (
              <span className="bg-red-600/90 backdrop-blur-md px-2 py-0.5 rounded-md font-bold text-[10px]">
                {t(getConditionLabelKey(listing.condition)) ||
                  listing.condition}
              </span>
            )}
          </div>
        </div>

        {/* محتوى وتفاصيل الإعلان */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3">
          <div>
            {/* السعر + شارة قابل للتفاوض */}
            <div className="flex items-baseline gap-1.5 mb-1.5 flex-wrap">
              <span className="text-xl font-black text-[#dc2626] tracking-tight">
                {formattedPrice}
              </span>
              <span className="text-xs font-bold text-red-500">
                {t("currency") || (isRTL ? "ج.م" : "EGP")}
              </span>

              {/* قابل للتفاوض (isNegotiable) */}
              {(listing.isNegotiable || listing.negotiable) && (
                <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-100">
                  {translate("negotiable", "قابل للتفاوض", "Negotiable")}
                </span>
              )}
            </div>

            {/* عنوان الإعلان */}
            <h3 className="text-slate-800 font-bold text-sm leading-snug line-clamp-2 group-hover:text-[#dc2626] transition-colors">
              {listing.title ||
                translate("noTitle", "إعلان بدون عنوان", "Untitled Listing")}
            </h3>
          </div>

          {/* الفوتر: البائع والموقع والوقت */}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              {/* بيانات البائع */}
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-red-100 bg-red-50 text-red-600">
                  {listing.userId?.avatar ? (
                    <img
                      src={listing.userId.avatar}
                      alt={listing.userId?.name}
                      className="block h-full w-full rounded-full object-cover object-center"
                    />
                  ) : (
                    <User size={12} />
                  )}
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  <span className="font-semibold text-slate-700 truncate max-w-[90px]">
                    {listing.userId?.name || t("user") || (isRTL ? "المعلن" : "Seller")}
                  </span>
                  <SellerVerificationBadge listing={listing} />
                </div>
              </div>

              {/* وقت النشر */}
              <span className="text-[11px] text-slate-400 flex items-center gap-1 flex-shrink-0">
                <Clock size={11} />
                {listing.timeAgo ||
                  t("timeAgo") ||
                  (isRTL ? "منذ قليل" : "Just now")}
              </span>
            </div>

            {/* رقم هاتف البائع للاتصال المباشر */}
            {sellerTelHref && (
              <a
                href={sellerTelHref}
                onClick={(event) => event.stopPropagation()}
                title={`${callSellerLabel}: ${sellerPhone}`}
                aria-label={`${callSellerLabel}: ${sellerPhone}`}
                className="flex w-fit items-center gap-1.5 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-bold text-[#dc2626] transition-colors hover:bg-red-100"
              >
                <Phone size={11} className="flex-shrink-0" aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {sellerPhone}
                </span>
              </a>
            )}

            {/* الموقع الجغرافي */}
            <div className="flex items-center gap-1 text-slate-400 text-xs">
              <MapPin size={12} className="text-slate-400 flex-shrink-0" />
              <span className="truncate">
                {getListingLocationLabel(listing, language) ||
                  t("allCities") ||
                  (isRTL ? "جميع المدن" : "All Cities")}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------
     الوضع الثاني (الافتراضي): العرض الأفقي (List View)
  ------------------------------------------------------------- */
  return (
    <div
      onClick={onClick}
      className="group relative bg-white rounded-2xl p-3 sm:p-4 border border-slate-100 hover:border-red-200/90 shadow-sm hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 flex flex-row gap-3 sm:gap-4 overflow-hidden cursor-pointer mb-3"
    >
      {/* شريط تمييز جانبي عند الـ Hover بلون المشروع */}
      <div
        className={`absolute top-0 bottom-0 ${
          isRTL ? "right-0" : "left-0"
        } w-1 bg-gradient-to-b from-red-500 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity`}
      />

      {/* حاوية الصورة */}
      <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-36 sm:w-36 md:h-40 md:w-44">
        <img
          src={imageSrc}
          alt={listing.title}
          onError={() => setImageError(true)}
          className="h-full w-full object-contain object-center"
          loading="lazy"
        />

        {/* تظليل علوي وسفلي */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

        {/* تصنيف الإعلان فوق الصورة */}
        <div className="absolute top-1.5 start-1.5 z-10">
          <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md tracking-wide">
            {categoryName || translate("general", "عام", "General")}
          </span>
        </div>

        {/* مؤشر عدد الصور */}
        {listing.images?.length > 1 && (
          <div className="absolute bottom-1.5 start-1.5 z-10">
            <span className="flex items-center gap-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
              <Camera size={10} />
              {listing.images.length}
            </span>
          </div>
        )}

        {/* شارة إعلان مميز للموبايل فوق الصورة */}
        {(listing.isFeatured || listing.featured) && (
          <div className="absolute top-1.5 end-1.5 z-10 sm:hidden">
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow">
              <Sparkles size={11} />
            </span>
          </div>
        )}
      </div>

      {/* قسم تفاصيل الإعلان والمعلومات */}
      <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
        <div>
          {/* السطر العلوي: شارة مميز على الشاشات الأكبر + زر المفضلة */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              {(listing.isFeatured || listing.featured) && (
                <span className="hidden sm:inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  <Sparkles size={11} className="text-amber-500" />
                  {translate("featured", "إعلان مميز", "Featured")}
                </span>
              )}

              {/* حالة السلعة */}
              {listing.condition && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <Tag size={10} />
                  {t(getConditionLabelKey(listing.condition)) ||
                    listing.condition}
                </span>
              )}
            </div>

            {/* زر حفظ الإعلان للمفضلة */}
            <button
              type="button"
              onClick={handleLikeToggle}
              disabled={loadingFavorite}
              className={`p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors active:scale-90 ${
                loadingFavorite ? "opacity-75 cursor-wait" : ""
              }`}
              title={translate("saveListing", "حفظ الإعلان", "Save Listing")}
            >
              <Heart
                size={17}
                className={isLiked ? "fill-red-600 text-red-600" : ""}
              />
            </button>
          </div>

          {/* عنوان الإعلان الرئيسي */}
          <h3 className="text-slate-800 text-sm sm:text-base font-bold leading-snug line-clamp-2 group-hover:text-[#dc2626] transition-colors mb-2">
            {listing.title ||
              translate("noTitle", "إعلان بدون عنوان", "Untitled Listing")}
          </h3>

          {/* السعر وتفاصيله */}
          <div className="flex items-baseline gap-1.5 mb-2 flex-wrap">
            <span className="text-[#dc2626] font-black text-lg sm:text-xl tracking-tight">
              {formattedPrice}
            </span>
            <span className="text-red-500 text-xs font-bold">
              {t("currency") || (isRTL ? "ج.م" : "EGP")}
            </span>

            {/* قابل للتفاوض */}
            {(listing.isNegotiable || listing.negotiable) && (
              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-100">
                {translate("negotiable", "قابل للتفاوض", "Negotiable")}
              </span>
            )}
          </div>
        </div>

        {/* الجزء السفلي: البائع، المكان، والوقت */}
        <div className="flex flex-wrap items-center justify-between gap-y-2 pt-2 border-t border-slate-100/90 text-xs">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            {/* هوية المعلن وتوثيقه */}
            <div className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100/80 px-2 py-1 rounded-lg transition-colors">
              <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-100 text-red-600">
                {listing.userId?.avatar ? (
                  <img
                    src={listing.userId.avatar}
                    alt={listing.userId?.name}
                    className="block h-full w-full rounded-full object-cover object-center"
                  />
                ) : (
                  <User size={10} />
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-700 truncate max-w-[85px] sm:max-w-[120px]">
                {listing.userId?.name ||
                  t("user") ||
                  (isRTL ? "المعلن" : "Seller")}
              </span>
              <SellerVerificationBadge listing={listing} />
            </div>

            {/* رقم هاتف البائع للاتصال المباشر */}
            {sellerTelHref && (
              <a
                href={sellerTelHref}
                onClick={(event) => event.stopPropagation()}
                title={`${callSellerLabel}: ${sellerPhone}`}
                aria-label={`${callSellerLabel}: ${sellerPhone}`}
                className="flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-bold text-[#dc2626] transition-colors hover:bg-red-100"
              >
                <Phone size={11} className="flex-shrink-0" aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {sellerPhone}
                </span>
              </a>
            )}

            {/* الموقع والمدينة */}
            <div className="flex items-center gap-1 text-slate-500 text-[11px] sm:text-xs">
              <MapPin size={13} className="text-red-500/70 flex-shrink-0" />
              <span className="truncate max-w-[90px] sm:max-w-[140px]">
                {getListingLocationLabel(listing, language) ||
                  t("allCities") ||
                  (isRTL ? "المدينة" : "Location")}
              </span>
            </div>

            {listing.viewsCount !== undefined && (
              <div className="hidden md:flex items-center gap-1 text-slate-400 text-[11px]">
                <Eye size={12} />
                <span>{listing.viewsCount}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 text-slate-400 text-[11px]">
            <Clock size={12} />
            <span>
              {listing.timeAgo ||
                t("timeAgo") ||
                (isRTL ? "منذ قليل" : "Just now")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
