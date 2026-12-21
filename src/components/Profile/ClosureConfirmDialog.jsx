import React, { useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  PRICING_MODELS,
  formatMinorToSar,
  parsePositiveSarToMinor,
  previewPostSaleCommission,
} from "../../utils/pricing";

/**
 * Bilingual confirmation for closing an advertisement.
 * - Legacy / prepaid: Yes emits onYes (prepaid closes with no extra payment).
 * - Post-sale commission (Amanah): Yes opens the actual sale price step with a
 *   server-mirrored 1% commission preview and explicit confirmation; confirm
 *   emits onYes(listing, { salePrice, saleConfirmed: true }).
 * - No emits onNo (close without payment).
 * - Cancel, Escape, and backdrop click emit onCancel without changes.
 */
const ClosureConfirmDialog = ({
  listing,
  loading = false,
  onYes,
  onNo,
  onCancel,
}) => {
  const { t, direction } = useLanguage();
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const titleId = "closure-dialog-title";
  const descriptionId = "closure-dialog-description";

  const isPostSale =
    listing?.pricingModel === PRICING_MODELS.POST_SALE_COMMISSION;
  const isPrepaid = listing?.pricingModel === PRICING_MODELS.PREPAID;

  const [step, setStep] = useState("question");
  const [salePrice, setSalePrice] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [formError, setFormError] = useState("");

  const salePriceMinor = parsePositiveSarToMinor(salePrice);
  const preview =
    salePriceMinor === null ? null : previewPostSaleCommission(salePrice);
  const isPriceInvalid = salePrice.trim() !== "" && salePriceMinor === null;
  const isPriceTooSmall =
    salePriceMinor !== null && preview === null;

  useEffect(() => {
    const previouslyFocused =
      typeof document !== "undefined" ? document.activeElement : null;
    const previousOverflow =
      typeof document !== "undefined" ? document.body.style.overflow : "";
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
    cancelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!loading) onCancel();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current
        ? Array.from(
            dialogRef.current.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (typeof document !== "undefined") {
        document.body.style.overflow = previousOverflow;
      }
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [loading, onCancel]);

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !loading) {
      onCancel();
    }
  };

  const handleInitialYes = () => {
    if (isPostSale) {
      setFormError("");
      setStep("sale");
      return;
    }
    onYes?.(listing);
  };

  const handleSaleConfirm = () => {
    if (loading) return;
    if (salePriceMinor === null) {
      setFormError(t("pricingPostSaleInvalidPrice"));
      return;
    }
    if (!preview) {
      setFormError(t("pricingPostSalePriceTooSmall"));
      return;
    }
    if (!confirmed) {
      setFormError(t("pricingPostSaleConfirmRequired"));
      return;
    }
    setFormError("");
    onYes?.(listing, {
      salePrice: salePrice.trim(),
      saleConfirmed: true,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
      dir={direction}
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label={t("close")}
          className="absolute end-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
        >
          <X size={18} />
        </button>

        <h2
          id={titleId}
          className="pe-8 text-lg font-black text-slate-900"
        >
          {step === "sale"
            ? t("pricingPostSaleTitle")
            : t("closeAdvertisement")}
        </h2>

        {step === "sale" ? (
          <div className="mt-3 space-y-3">
            <p id={descriptionId} className="text-xs font-semibold leading-6 text-slate-600">
              {t("pricingPostSaleDialogHint")}
            </p>
            <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs font-semibold leading-6 text-amber-800">
              {t("pricingPostSaleAmanahNote")}
            </p>

            <div className="space-y-1">
              <label
                htmlFor="post-sale-actual-price"
                className="text-xs font-bold text-slate-500"
              >
                {t("pricingPostSaleSalePriceLabel")}
              </label>
              <input
                id="post-sale-actual-price"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={salePrice}
                onChange={(e) => {
                  setSalePrice(e.target.value);
                  setConfirmed(false);
                  setFormError("");
                }}
                disabled={loading}
                placeholder={t("pricingPostSaleSalePricePlaceholder")}
                aria-invalid={isPriceInvalid || isPriceTooSmall ? "true" : undefined}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none transition focus:border-[#dc2626] focus:bg-white"
              />
              {isPriceInvalid && (
                <p role="alert" className="text-xs font-bold text-red-600">
                  {t("pricingPostSaleInvalidPrice")}
                </p>
              )}
              {isPriceTooSmall && (
                <p role="alert" className="text-xs font-bold text-red-600">
                  {t("pricingPostSalePriceTooSmall")}
                </p>
              )}
            </div>

            {preview && (
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-600">
                <div className="flex items-center justify-between">
                  <span>{t("pricingPostSaleSalePriceLabel")}</span>
                  <span dir="ltr" className="font-black text-slate-900">
                    {formatMinorToSar(preview.salePriceMinor)} {t("currency")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>
                    {t("pricingPostSaleRate")} ({preview.commissionRatePercent}%)
                  </span>
                  <span dir="ltr" className="font-black text-[#dc2626]">
                    {formatMinorToSar(preview.commissionAmountMinor)}{" "}
                    {t("currency")}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-1.5">
                  <span>{t("pricingPostSaleFinalPayable")}</span>
                  <span dir="ltr" className="font-black text-slate-900">
                    {formatMinorToSar(preview.commissionAmountMinor)}{" "}
                    {t("currency")}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 p-3">
              <input
                id="post-sale-confirm"
                type="checkbox"
                checked={confirmed}
                disabled={loading || !preview}
                onChange={(e) => {
                  setConfirmed(e.target.checked);
                  setFormError("");
                }}
                className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[#dc2626]"
              />
              <label
                htmlFor="post-sale-confirm"
                className="text-xs font-semibold leading-5 text-slate-700"
              >
                {t("pricingPostSaleConfirmLabel")}
              </label>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
              >
                {formError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("question");
                  setFormError("");
                }}
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
              >
                {t("back")}
              </button>
              <button
                type="button"
                onClick={handleSaleConfirm}
                disabled={loading || !preview || !confirmed}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {t("pricingPostSaleProceed")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <p
              id={descriptionId}
              className="mt-3 text-base font-bold leading-7 text-slate-700"
            >
              {t("closeAdvertisementQuestion")}
            </p>
            {listing?.title && (
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                {listing.title}
              </p>
            )}
            {isPrepaid && (
              <p className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs font-semibold leading-6 text-emerald-800">
                {t("closurePrepaidNoFee")}
              </p>
            )}
            {isPostSale && (
              <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs font-semibold leading-6 text-amber-800">
                {t("pricingPostSaleNoSaleNote")}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleInitialYes}
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {t("yes")}
              </button>
              <button
                type="button"
                onClick={() => onNo?.(listing)}
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
              >
                {t("no")}
              </button>
            </div>

            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="mt-3 min-h-11 w-full rounded-xl px-4 py-2.5 text-sm font-bold text-slate-500 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {t("cancel")}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ClosureConfirmDialog;
