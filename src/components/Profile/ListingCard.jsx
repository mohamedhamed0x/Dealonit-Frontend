import React, { useState } from "react";
import {
  Camera,
  Calendar,
  CreditCard,
  Edit3,
  Layers,
  MapPin,
  Tag,
  Trash2,
  XCircle,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getCategoryName } from "../../utils/category";
import { resolveImageUrl } from "../../utils/imageUrl";
import { getAnimalTypeLabel } from "../../constants/petAttributes";
import { getConditionLabelKey } from "../../constants/listingConditions";
import { getListingLocationLabel } from "../../constants/saudiCities";
import { isListingOwner } from "../../utils/listingOwnership";
import {
  PRICING_MODELS,
  formatMinorToSar,
  formatPricingDate,
  getPricingModelLabelKey,
} from "../../utils/pricing";

const getImageUrl = (imageName) => {
  if (!imageName) return "/placeholder-image.png";
  return resolveImageUrl(imageName) || "/placeholder-image.png";
};

const ListingCard = ({
  listing,
  isArabic,
  onEdit,
  onDelete,
  onClose,
  onPay,
  actionLoading,
}) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [renderedAt] = useState(Date.now);
  // Owner-only pricing and lifecycle metadata must only be rendered for the
  // authenticated owner of this listing, even if stale state ever lingers.
  const isOwner = isListingOwner(listing, user);
  const categoryName = getCategoryName(
    listing.category,
    isArabic ? "ar" : "en",
  );
  const locationLabel = getListingLocationLabel(
    listing,
    isArabic ? "ar" : "en",
  );

  const formattedDate = listing.createdAt
    ? new Date(listing.createdAt).toLocaleDateString(
        isArabic ? "ar-EG" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        },
      )
    : null;

  const hasMultipleImages = listing.images && listing.images.length > 1;
  const isActive = listing.status === "approved";
  const isClosed = listing.status === "closed";
  const isPrepaid = listing.pricingModel === PRICING_MODELS.PREPAID;
  const isPostSale =
    listing.pricingModel === PRICING_MODELS.POST_SALE_COMMISSION;
  const isPendingPrepaid =
    isPrepaid && listing.status === "pending" && !listing.activatedAt;
  const isPaidPrepaid = isPrepaid && Boolean(listing.activatedAt || listing.prepaidPayment);
  const expiresAtMs = listing.expiresAt
    ? new Date(listing.expiresAt).getTime()
    : NaN;
  const isExpiredPrepaid =
    isPrepaid &&
    listing.status === "approved" &&
    Number.isFinite(expiresAtMs) &&
    expiresAtMs <= renderedAt;
  const prepaidTotal =
    listing.prepaidPricing &&
    Number.isSafeInteger(Number(listing.prepaidPricing.totalAmountMinor))
      ? Number(listing.prepaidPricing.totalAmountMinor)
      : null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={getImageUrl(listing.images[0])}
            alt={listing.title}
            className="h-full w-full object-contain object-center"
            onError={(e) => {
              e.currentTarget.src =
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300' fill='%23f1f5f9'%3E%3Crect width='400' height='300' fill='%23f1f5f9'/%3E%3Cpath d='M170 130a20 20 0 1040 0 20 20 0 00-40 0zm-30 60l25-33 20 25 35-46 40 54H140z' fill='%23cbd5e1'/%3E%3C/svg%3E";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <Camera size={32} />
          </div>
        )}

        {hasMultipleImages && (
          <span className="absolute bottom-2.5 end-2.5 flex items-center gap-1 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <Layers size={13} />+{listing.images.length - 1}
          </span>
        )}

        <div className="absolute start-2.5 top-2.5">
          <StatusBadge status={listing.status} isArabic={isArabic} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {categoryName && (
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Tag size={13} className="text-[#dc2626]" />
              {categoryName}
            </span>
          )}
          <span className="text-slate-300">•</span>
          {listing.animalType && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {getAnimalTypeLabel(
                listing.animalType,
                isArabic ? "ar" : "en",
              )}
            </span>
          )}
          {listing.condition && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {t(getConditionLabelKey(listing.condition)) ||
                listing.condition}
            </span>
          )}
          {locationLabel && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <MapPin size={12} className="text-[#dc2626]" />
              {locationLabel}
            </span>
          )}
          {isOwner && listing.pricingModel && (
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                isPrepaid
                  ? "bg-indigo-50 text-indigo-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {t(getPricingModelLabelKey(listing.pricingModel))}
            </span>
          )}
        </div>

        {isOwner && isPendingPrepaid && (
          <div className="mb-2 space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-2.5">
            <p className="text-[11px] font-bold text-amber-800">
              {t("pricingPrepaidPendingBadge")}
              {prepaidTotal !== null && (
                <span dir="ltr" className="ms-1">
                  ({formatMinorToSar(prepaidTotal)} {t("currency")})
                </span>
              )}
            </p>
            <p className="text-[10px] font-semibold leading-4 text-amber-700">
              {t("pricingPrepaidUnpublishedHint")}
            </p>
            {onPay && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => onPay(listing)}
                className="mt-1 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#dc2626] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
              >
                <CreditCard size={13} />
                {t("pricingCompletePayment")}
              </button>
            )}
          </div>
        )}

        {isOwner && (isPaidPrepaid || isPostSale) && !isClosed && (
          <div className="mb-2 space-y-0.5 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-[10px] font-semibold text-slate-600">
            {isPrepaid && !isPendingPrepaid && (
              <>
                {isExpiredPrepaid && (
                  <p className="font-bold text-red-600">
                    {t("pricingExpiredBadge")}
                  </p>
                )}
                {listing.activatedAt && (
                  <p>
                    {t("pricingActivatedAt")}:{" "}
                    {formatPricingDate(listing.activatedAt, language)}
                  </p>
                )}
                {listing.expiresAt && (
                  <p>
                    {t("pricingExpiresAt")}:{" "}
                    {formatPricingDate(listing.expiresAt, language)}
                  </p>
                )}
              </>
            )}
            {isPostSale && (
              <p className="text-[10px] leading-4">
                {t("pricingDetailsPostSale")}
              </p>
            )}
          </div>
        )}

        <h3 className="line-clamp-1 text-base font-bold text-slate-900">
          {listing.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
          {listing.description}
        </p>

        <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
          <div>
            <span className="text-lg font-black text-[#dc2626]">
              {listing.price}
            </span>
          </div>

          {formattedDate && (
            <span className="flex items-center gap-1 text-[11px] text-slate-400">
              <Calendar size={12} />
              {formattedDate}
            </span>
          )}
        </div>

        {isOwner && !isClosed && (
          <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => onEdit(listing)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Edit3 size={14} />
              {isArabic ? "تعديل" : "Edit"}
            </button>
            <button
              type="button"
              disabled={actionLoading || isPaidPrepaid}
              title={isPaidPrepaid ? t("pricingPaymentPreserved") : undefined}
              onClick={() => onDelete(listing._id)}
              className="flex items-center justify-center rounded-xl border border-red-100 bg-red-50/50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        {isOwner && isActive && onClose && !isExpiredPrepaid && (
          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onClose(listing)}
            className="mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
          >
            <XCircle size={14} />
            {isArabic ? "إغلاق الإعلان" : "Close Advertisement"}
          </button>
        )}
      </div>
    </div>
  );
};

export default ListingCard;
