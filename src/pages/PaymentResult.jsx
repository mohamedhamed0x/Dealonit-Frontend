import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getApiErrorMessage } from "../utils/apiError";
import { formatMinorToSar } from "../utils/commission";
import {
  PRICING_MODELS,
  calculatePostSaleCommissionFromMinor,
  formatPricingDate,
  getPricingModelLabelKey,
} from "../utils/pricing";

const isHttpsUrl = (value) =>
  typeof value === "string" && /^https:\/\/[^\s]+$/i.test(value.trim());

const PAYMENT_STATUS_KEYS = {
  initiated: "paymentStatusInitiated",
  pending: "paymentStatusPending",
  paid: "paymentStatusPaid",
  failed: "paymentStatusFailed",
  canceled: "paymentStatusCanceled",
  expired: "paymentStatusExpired",
};

const mergeVerificationResult = (base, verified) => ({
  ...(base || {}),
  closure: verified?.closure || base?.closure || null,
  payment: verified?.payment || base?.payment || null,
  listing: {
    ...(base?.listing || {}),
    ...(verified?.listing || {}),
  },
});

/**
 * Load the payment state for the listing (prepaid activation, post-sale
 * commission or legacy closure) and, whenever a payment attempt exists, ask
 * the backend to re-query MyFatoorah server-to-server. The GET response is
 * shown if provider verification fails so the user still sees the last
 * backend-confirmed state.
 */
const fetchPaymentState = async ({ listingId, language }) => {
  const res = await api.get(`/listings/${listingId}/payment-state`, {
    params: { lang: language },
  });
  const loaded = res.data?.data || null;
  if (!loaded?.payment) return { data: loaded, verifyError: null };
  try {
    const verifyRes = await api.post(
      "/payments/verify",
      { listingId },
      { params: { lang: language } },
    );
    const verified = verifyRes.data?.data || null;
    if (!verified) return { data: loaded, verifyError: null };
    return {
      data: mergeVerificationResult(loaded, verified),
      verifyError: null,
    };
  } catch (verifyError) {
    return { data: loaded, verifyError };
  }
};

const PaymentResult = () => {
  const { listingId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { direction, language, t } = useLanguage();
  const isArabic = language === "ar";
  const BackIcon = isArabic ? ArrowRight : ArrowLeft;
  const viewerId = user?._id || user?.id || null;
  const requestSeq = useRef(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState("");

  const loadStatus = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = ++requestSeq.current;
      // Let the effect finish before touching state so initial render stays
      // stable and lint's synchronous-setState rule is respected.
      await Promise.resolve();
      if (requestId !== requestSeq.current) return;
      if (!silent) {
        setLoading(true);
        setData(null);
      } else {
        setRefreshing(true);
      }
      setError("");
      try {
        const { data: nextData, verifyError } = await fetchPaymentState({
          listingId,
          language,
        });
        if (requestId !== requestSeq.current) return;
        setData(nextData);
        if (verifyError) {
          setError(getApiErrorMessage(verifyError, t, "paymentVerifyError"));
        }
      } catch (err) {
        if (requestId !== requestSeq.current) return;
        if (!silent) setData(null);
        setError(getApiErrorMessage(err, t, "paymentLoadError"));
      } finally {
        if (requestId === requestSeq.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [language, listingId, t],
  );

  useEffect(() => {
    let active = true;
    const requestId = ++requestSeq.current;
    const fetchStatus = async () => {
      await Promise.resolve();
      if (!active || requestId !== requestSeq.current) return;
      setLoading(true);
      setData(null);
      setError("");
      try {
        const { data: nextData, verifyError } = await fetchPaymentState({
          listingId,
          language,
        });
        if (!active || requestId !== requestSeq.current) return;
        setData(nextData);
        setError(
          verifyError
            ? getApiErrorMessage(verifyError, t, "paymentVerifyError")
            : "",
        );
      } catch (err) {
        if (!active || requestId !== requestSeq.current) return;
        setData(null);
        setError(getApiErrorMessage(err, t, "paymentLoadError"));
      } finally {
        if (active && requestId === requestSeq.current) setLoading(false);
      }
    };
    fetchStatus();
    return () => {
      active = false;
      requestSeq.current += 1;
    };
  }, [language, listingId, t, viewerId]);

  const closure = data?.closure || null;
  const payment = data?.payment || null;
  const listing = data?.listing || null;
  const listingTitle = listing?.title || location.state?.listingTitle || "";

  const pricingModel =
    listing?.pricingModel || payment?.pricingModel || closure?.pricingModel || null;
  const paymentPurpose =
    payment?.paymentPurpose ||
    (pricingModel === PRICING_MODELS.PREPAID
      ? "LISTING_ACTIVATION"
      : "SALE_COMMISSION");
  const isPrepaid =
    pricingModel === PRICING_MODELS.PREPAID ||
    paymentPurpose === "LISTING_ACTIVATION";
  const isPostSale = pricingModel === PRICING_MODELS.POST_SALE_COMMISSION;
  const isNoSale = closure?.closureType === "no_sale";

  const paymentStatus = payment?.status || null;
  const isPaid = paymentStatus === "paid";

  const isPrepaidClosedSold =
    isPrepaid &&
    closure?.closureType === "sold" &&
    closure?.status === "closed";
  const isPrepaidActive =
    isPrepaid && isPaid && listing?.status === "approved";
  const isPostSaleOrLegacyClosed =
    !isPrepaid && closure?.status === "closed";
  const showSuccess =
    isNoSale ||
    isPrepaidClosedSold ||
    isPrepaidActive ||
    isPostSaleOrLegacyClosed ||
    (isPrepaid && isPaid && listing?.status === "closed");

  const isFailureState =
    !showSuccess &&
    (["failed", "canceled", "expired"].includes(paymentStatus) ||
      ["payment_failed", "payment_canceled"].includes(closure?.status));
  const hasPendingPayment =
    !showSuccess &&
    ["initiated", "pending"].includes(paymentStatus) &&
    isHttpsUrl(payment?.invoiceUrl);
  const needsPrepaidPayment =
    !showSuccess && isPrepaid && !payment && listing?.status === "pending";

  const amountMinor =
    payment?.amountMinor ??
    closure?.commissionAmountMinor ??
    listing?.prepaidPricing?.totalAmountMinor ??
    null;
  const formattedAmount =
    amountMinor === null || amountMinor === undefined
      ? ""
      : formatMinorToSar(Number(amountMinor));

  const statusKey = PAYMENT_STATUS_KEYS[paymentStatus] || "paymentStatusPending";
  const statusClasses = showSuccess
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : isFailureState
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-amber-50 text-amber-700 border-amber-200";

  const prepaidSnapshot = listing?.prepaidPricing || null;
  const prepaidBaseMinor = prepaidSnapshot?.baseAmountMinor ?? payment?.baseAmountMinor ?? null;
  const prepaidVatMinor =
    prepaidSnapshot?.vatAmountMinor ??
    payment?.vatAmountMinor ??
    (payment?.vatRatePercent !== undefined && payment?.baseAmountMinor !== undefined
      ? Math.floor(
          (Number(payment.baseAmountMinor) * Number(payment.vatRatePercent)) / 100,
        )
      : null);
  const prepaidTotalMinor =
    prepaidSnapshot?.totalAmountMinor ?? payment?.amountMinor ?? null;

  const salePriceMinor =
    closure?.actualSalePriceMinor ?? payment?.salePriceMinor ?? null;
  const commissionRatePercent =
    closure?.commissionRatePercent ??
    payment?.commissionRatePercent ??
    (isPostSale ? 1 : null);
  const commissionAmountMinor =
    closure?.commissionAmountMinor ??
    payment?.commissionAmountMinor ??
    payment?.amountMinor ??
    null;
  const storedMinimumCommissionApplied =
    typeof closure?.minimumCommissionApplied === "boolean"
      ? closure.minimumCommissionApplied
      : typeof payment?.minimumCommissionApplied === "boolean"
        ? payment.minimumCommissionApplied
        : null;
  const derivedCommission =
    isPostSale && salePriceMinor !== null
      ? calculatePostSaleCommissionFromMinor(Number(salePriceMinor))
      : null;
  const minimumCommissionApplied =
    isPostSale &&
    (storedMinimumCommissionApplied !== null
      ? storedMinimumCommissionApplied
      : derivedCommission?.minimumCommissionApplied === true &&
        Number(commissionAmountMinor) === derivedCommission.commissionAmountMinor);
  const activatedAt = listing?.activatedAt || null;
  const expiresAt = listing?.expiresAt || null;
  const closedAt = closure?.closedAt || null;

  const handleRetry = async () => {
    if (retrying) return;
    setRetrying(true);
    setError("");
    try {
      if (isPrepaid) {
        // Safe retry: the backend reuses pending attempts or creates a fresh
        // MyFatoorah payment while preserving failed/canceled/expired records.
        const res = await api.post(
          `/listings/${listingId}/prepaid-payment`,
          {},
          { params: { lang: language } },
        );
        const next = res.data?.data || {};
        setData((previous) => ({
          ...(previous || {}),
          closure: previous?.closure || null,
          payment: next.payment || previous?.payment || null,
          listing: {
            ...(previous?.listing || {}),
            ...(next.listing || {}),
          },
        }));
        return;
      }
      const requestBody = { sold: true };
      if (isPostSale) {
        requestBody.saleConfirmed = true;
        if (Number.isSafeInteger(Number(closure?.actualSalePriceMinor))) {
          requestBody.salePrice = formatMinorToSar(
            Number(closure.actualSalePriceMinor),
          );
        }
      }
      const res = await api.post(
        `/listings/${listingId}/closure`,
        requestBody,
        { params: { lang: language } },
      );
      const next = res.data?.data || {};
      setData((previous) => ({
        ...(previous || {}),
        closure: next.closure || previous?.closure || null,
        payment: next.payment || previous?.payment || null,
        listing: {
          ...(previous?.listing || {}),
          ...(next.listing || {}),
        },
      }));
    } catch (err) {
      setError(getApiErrorMessage(err, t, "paymentRetryError"));
    } finally {
      setRetrying(false);
    }
  };

  const showRetryButton =
    !showSuccess &&
    !isNoSale &&
    (isFailureState || needsPrepaidPayment) &&
    (isPrepaid || Boolean(closure));

  const retryLabel = needsPrepaidPayment
    ? retrying
      ? t("paymentCreating")
      : t("paymentCreate")
    : retrying
      ? t("paymentRetrying")
      : isPostSale
        ? t("pricingPostSaleRetry")
        : t("paymentRetry");

  return (
    <div
      className="min-h-screen bg-[#f8fafc] px-4 py-8 md:px-8"
      dir={direction}
    >
      <div className="mx-auto max-w-2xl">
        <Link
          to="/profile"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 transition hover:text-[#dc2626]"
        >
          <BackIcon size={16} />
          {t("paymentBackToProfile")}
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-l from-red-50/70 to-white px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-[#dc2626]/10 text-[#dc2626]">
                <CreditCard size={22} />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-black text-slate-900 sm:text-xl">
                  {isPrepaid
                    ? t("pricingPrepaidPaymentTitle")
                    : isPostSale
                      ? t("pricingPostSalePaymentTitle")
                      : t("paymentTitle")}
                </h1>
                {listingTitle && (
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-500">
                    {t("paymentListingLabel")}: {listingTitle}
                  </p>
                )}
                {pricingModel && (
                  <p className="mt-0.5 text-[11px] font-bold text-slate-500">
                    {t("pricingModelLabel")}:{" "}
                    {t(getPricingModelLabelKey(pricingModel))}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Loader2
                  className="animate-spin text-[#dc2626]"
                  size={32}
                />
                <p className="mt-3 text-sm font-bold text-slate-500">
                  {t("paymentLoading")}
                </p>
              </div>
            ) : !listing && !closure && !payment ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-center">
                <AlertTriangle
                  size={26}
                  className="mx-auto mb-2 text-red-500"
                />
                <p className="text-sm font-bold text-red-700">
                  {error || t("paymentLoadError")}
                </p>
                <button
                  type="button"
                  onClick={() => loadStatus()}
                  className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  <RefreshCw size={15} />
                  {t("paymentRefreshStatus")}
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-red-100 bg-red-50 p-3.5 text-xs font-bold text-red-700"
                  >
                    <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {isNoSale ? (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center">
                    <CheckCircle2
                      size={28}
                      className="mx-auto mb-2 text-emerald-600"
                    />
                    <p className="text-sm font-bold text-emerald-800">
                      {t("paymentClosedNoSaleNote")}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {formattedAmount && (
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                          <p className="text-[11px] font-bold text-slate-400">
                            {isPrepaid
                              ? t("pricingPrepaidTotal")
                              : isPostSale
                                ? t("pricingPostSaleFinalPayable")
                                : t("paymentAmountLabel")}
                          </p>
                          <p
                            className="mt-1 text-2xl font-black text-slate-900"
                            dir="ltr"
                          >
                            {formattedAmount}{" "}
                            <span className="text-sm font-bold text-[#dc2626]">
                              {payment?.currency === "SAR" ||
                              !payment?.currency
                                ? t("currency")
                                : payment.currency}
                            </span>
                          </p>
                        </div>
                      )}
                      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                        <p className="text-[11px] font-bold text-slate-400">
                          {t("paymentStatusLabel")}
                        </p>
                        <span
                          className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusClasses}`}
                        >
                          {showSuccess ? (
                            <CheckCircle2 size={14} />
                          ) : isFailureState ? (
                            <XCircle size={14} />
                          ) : (
                            <Clock size={14} />
                          )}
                          {showSuccess
                            ? t("paymentStatusPaid")
                            : isFailureState
                              ? t(
                                  PAYMENT_STATUS_KEYS[
                                    paymentStatus ||
                                      (closure?.status === "payment_canceled"
                                        ? "canceled"
                                        : "failed")
                                  ] || "paymentStatusFailed",
                                )
                              : t(statusKey)}
                        </span>
                      </div>
                    </div>

                    {/* Pricing breakdown */}
                    {isPrepaid && !isPrepaidClosedSold && (
                      <div className="rounded-2xl border border-slate-100 bg-white p-4">
                        <p className="mb-2 text-xs font-black text-slate-700">
                          {t("paymentActivationDetailsTitle")}
                        </p>
                        <dl className="space-y-1.5 text-xs font-semibold text-slate-600">
                          {prepaidBaseMinor !== null && (
                            <div className="flex items-center justify-between">
                              <dt>{t("pricingPrepaidBase")}</dt>
                              <dd dir="ltr" className="font-black text-slate-900">
                                {formatMinorToSar(Number(prepaidBaseMinor))}{" "}
                                {t("currency")}
                              </dd>
                            </div>
                          )}
                          {prepaidVatMinor !== null && (
                            <div className="flex items-center justify-between">
                              <dt>{t("pricingPrepaidVat")}</dt>
                              <dd dir="ltr" className="font-black text-slate-900">
                                {formatMinorToSar(Number(prepaidVatMinor))}{" "}
                                {t("currency")}
                              </dd>
                            </div>
                          )}
                          {prepaidTotalMinor !== null && (
                            <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
                              <dt>{t("pricingPrepaidTotal")}</dt>
                              <dd dir="ltr" className="font-black text-[#dc2626]">
                                {formatMinorToSar(Number(prepaidTotalMinor))}{" "}
                                {t("currency")}
                              </dd>
                            </div>
                          )}
                        </dl>
                        <p className="mt-2 text-[11px] font-semibold text-slate-500">
                          {t("pricingPrepaidDuration")}
                        </p>
                      </div>
                    )}

                    {isPostSale && !isNoSale && (
                      <div className="rounded-2xl border border-slate-100 bg-white p-4">
                        <p className="mb-2 text-xs font-black text-slate-700">
                          {t("paymentSaleDetailsTitle")}
                        </p>
                        <dl className="space-y-1.5 text-xs font-semibold text-slate-600">
                          {salePriceMinor !== null && (
                            <div className="flex items-center justify-between">
                              <dt>{t("pricingPostSaleSalePriceLabel")}</dt>
                              <dd dir="ltr" className="font-black text-slate-900">
                                {formatMinorToSar(Number(salePriceMinor))}{" "}
                                {t("currency")}
                              </dd>
                            </div>
                          )}
                          {commissionRatePercent !== null && (
                            <div className="flex items-center justify-between">
                              <dt>{t("pricingPostSaleRate")}</dt>
                              <dd className="font-black text-slate-900">
                                {commissionRatePercent}%
                              </dd>
                            </div>
                          )}
                          {commissionAmountMinor !== null && (
                            <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
                              <dt>{t("pricingPostSaleFinalPayable")}</dt>
                              <dd dir="ltr" className="font-black text-[#dc2626]">
                                {formatMinorToSar(Number(commissionAmountMinor))}{" "}
                                {t("currency")}
                              </dd>
                            </div>
                          )}
                        </dl>
                        {minimumCommissionApplied && (
                          <p
                            role="note"
                            className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold leading-5 text-amber-800"
                          >
                            {t("pricingMinimumCommissionApplied")}
                          </p>
                        )}
                        <p className="mt-2 text-[11px] font-semibold leading-5 text-slate-500">
                          {t("pricingPostSaleAmanahNote")}
                        </p>
                      </div>
                    )}

                    {/* Provider references */}
                    {payment && (
                      <div className="rounded-2xl border border-slate-100 bg-white p-4">
                        <dl className="grid gap-1.5 text-[11px] font-semibold text-slate-600 sm:grid-cols-2">
                          <div>
                            <dt className="text-slate-400">
                              {t("paymentPurposeLabel")}
                            </dt>
                            <dd className="font-bold text-slate-800">
                              {payment.paymentPurpose === "LISTING_ACTIVATION"
                                ? t("paymentPrepaidLabel")
                                : isPostSale
                                  ? t("paymentSaleCommissionLabel")
                                  : "—"}
                            </dd>
                          </div>
                          {payment.invoiceId && (
                            <div>
                              <dt className="text-slate-400">
                                {t("paymentInvoiceLabel")}
                              </dt>
                              <dd dir="ltr" className="truncate font-bold text-slate-800">
                                {payment.invoiceId}
                              </dd>
                            </div>
                          )}
                          {payment.paymentId && (
                            <div>
                              <dt className="text-slate-400">
                                {t("adminPaymentId")}
                              </dt>
                              <dd dir="ltr" className="truncate font-bold text-slate-800">
                                {payment.paymentId}
                              </dd>
                            </div>
                          )}
                          {payment.transactionReference && (
                            <div>
                              <dt className="text-slate-400">
                                {t("paymentTransactionRefLabel")}
                              </dt>
                              <dd dir="ltr" className="truncate font-bold text-slate-800">
                                {payment.transactionReference}
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}

                    {showSuccess ? (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                        <p className="flex items-start gap-2 text-sm font-bold text-emerald-800">
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 flex-shrink-0"
                          />
                          {isPrepaid
                            ? t("pricingPrepaidPaidNote")
                            : isPostSale
                              ? t("pricingPostSalePaidNote")
                              : t("paymentPaidNote")}
                        </p>
                        {isPrepaidClosedSold && (
                          <p className="mt-1.5 ps-7 text-xs font-bold text-emerald-700">
                            {t("closureSoldWithoutPaymentSuccess")}
                          </p>
                        )}
                        <div className="mt-1.5 space-y-0.5 ps-7 text-xs font-semibold text-emerald-700">
                          {isPrepaid && activatedAt && (
                            <p>
                              {t("pricingActivatedAt")}:{" "}
                              {formatPricingDate(activatedAt, language)}
                            </p>
                          )}
                          {isPrepaid && expiresAt && (
                            <p>
                              {t("pricingExpiresAt")}:{" "}
                              {formatPricingDate(expiresAt, language)}
                            </p>
                          )}
                          {!isPrepaid && closedAt && (
                            <p>
                              {new Date(closedAt).toLocaleString(
                                isArabic ? "ar-SA-u-nu-latn" : "en-US",
                              )}
                            </p>
                          )}
                          {payment?.paidAt && (
                            <p>
                              {t("adminPaidAt")}:{" "}
                              {formatPricingDate(payment.paidAt, language)}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : isFailureState ? (
                      <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
                        <p className="flex items-start gap-2 text-sm font-bold text-red-700">
                          <AlertTriangle
                            size={18}
                            className="mt-0.5 flex-shrink-0"
                          />
                          {isPrepaid
                            ? t("pricingPrepaidFailureNote")
                            : isPostSale
                              ? t("pricingPostSaleFailedNote")
                              : t("paymentFailedNote")}
                        </p>
                        {payment?.failureReason && (
                          <p className="mt-1 ps-7 text-xs font-semibold text-red-600">
                            {payment.failureReason}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                        <p className="flex items-start gap-2 text-sm font-bold text-amber-800">
                          <Clock size={18} className="mt-0.5 flex-shrink-0" />
                          {isPrepaid
                            ? t("pricingPrepaidUnpublishedHint")
                            : isPostSale
                              ? t("pricingPostSalePaymentPendingNote")
                              : t("paymentPendingNote")}
                        </p>
                      </div>
                    )}

                    {hasPendingPayment && (
                      <div className="space-y-2">
                        <a
                          href={payment.invoiceUrl}
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b91c1c]"
                        >
                          <CreditCard size={18} />
                          {t("paymentPayNow")}
                        </a>
                        <p className="text-center text-[11px] font-semibold text-slate-400">
                          {t("paymentExternalHint")}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => loadStatus({ silent: true })}
                        disabled={refreshing || retrying}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                      >
                        <RefreshCw
                          size={16}
                          className={refreshing ? "animate-spin" : ""}
                        />
                        {t("paymentRefreshStatus")}
                      </button>
                      {showRetryButton && (
                        <button
                          type="button"
                          onClick={handleRetry}
                          disabled={retrying || refreshing}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
                        >
                          {retrying && (
                            <Loader2 size={16} className="animate-spin" />
                          )}
                          {retryLabel}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
