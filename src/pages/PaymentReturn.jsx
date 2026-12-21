import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import api from "../services/axios";
import { useLanguage } from "../context/LanguageContext";
import { getApiErrorMessage } from "../utils/apiError";
import {
  getPaymentReturnLookup,
  hasPaymentReturnLookup,
} from "../utils/paymentReturn";

/**
 * Handles the browser redirect from MyFatoorah's hosted checkout.
 *
 * Query parameters are used only to locate the payment; the backend always
 * re-queries MyFatoorah server-to-server before closing anything. Paid status
 * is never derived from the URL or client state.
 */
const PaymentReturn = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { direction, language, t } = useLanguage();
  const isArabic = language === "ar";
  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  const lookup = useMemo(
    () => getPaymentReturnLookup(location.search),
    [location.search],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      // Defer state updates so the effect body does not sync-set state.
      await Promise.resolve();
      if (!active) return;
      if (!hasPaymentReturnLookup(lookup)) {
        setError(t("paymentReturnInvalid"));
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const res = await api.post("/payments/verify", lookup, {
          params: { lang: language },
        });
        if (!active) return;
        const data = res.data?.data || {};
        const listingId =
          data.listing?._id ||
          data.closure?.listing ||
          data.payment?.listing ||
          "";
        if (!listingId) {
          setError(t("paymentReturnVerifyError"));
          setLoading(false);
          return;
        }
        // The backend response points to the authoritative result page; the
        // URL's own status/amount values are never consulted.
        navigate(`/payment/${listingId}`, {
          replace: true,
          state: { listingTitle: data.listing?.title || "" },
        });
      } catch (err) {
        if (!active) return;
        setError(
          getApiErrorMessage(err, t, "paymentReturnVerifyError"),
        );
        setLoading(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [attempt, language, lookup, navigate, t]);

  return (
    <div
      className="min-h-screen bg-[#f8fafc] px-4 py-8 md:px-8"
      dir={direction}
    >
      <div className="mx-auto max-w-xl">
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
                <ShieldCheck size={22} />
              </div>
              <h1 className="text-lg font-black text-slate-900 sm:text-xl">
                {t("paymentReturnTitle")}
              </h1>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Loader2
                  className="animate-spin text-[#dc2626]"
                  size={32}
                />
                <p className="mt-3 text-sm font-bold text-slate-600">
                  {t("paymentReturnLoading")}
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
                  <AlertTriangle
                    size={26}
                    className="mx-auto mb-2 text-red-500"
                  />
                  <p className="text-sm font-bold text-red-700">
                    {error || t("paymentReturnVerifyError")}
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setAttempt((value) => value + 1)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c]"
                  >
                    <RefreshCw size={16} />
                    {t("paymentReturnRetry")}
                  </button>
                  <Link
                    to="/profile"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    {t("paymentBackToProfile")}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentReturn;
