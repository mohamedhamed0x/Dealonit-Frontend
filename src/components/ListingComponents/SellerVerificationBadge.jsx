import React from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { getListingOwnerVerificationStatus } from "../../utils/sellerVerification";

const SellerVerificationBadge = ({ listing, className = "" }) => {
  const { t } = useLanguage();
  const status = getListingOwnerVerificationStatus(listing);
  const verified = status === "verified";
  const label = t(
    verified ? "sellerVerificationVerified" : "sellerVerificationUnverified",
  );
  const tooltip = t(
    verified
      ? "sellerVerificationVerifiedTooltip"
      : "sellerVerificationUnverifiedTooltip",
  );
  const Icon = verified ? CheckCircle2 : ShieldAlert;
  const tone = verified
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-red-200 bg-red-50 text-red-700";
  const iconTone = verified ? "text-emerald-600" : "text-red-600";

  return (
    <span
      title={tooltip}
      aria-label={`${label} — ${tooltip}`}
      data-verification-status={status}
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none ${tone} ${className}`}
    >
      <Icon
        size={12}
        className={`flex-shrink-0 ${iconTone}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
};

export default SellerVerificationBadge;
