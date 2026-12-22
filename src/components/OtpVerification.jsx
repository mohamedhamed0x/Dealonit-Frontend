import React, { useEffect, useState } from "react";
import {
  MailCheck,
  Loader2,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/axios";
import { useLanguage } from "../context/LanguageContext";
import { getApiErrorMessage } from "../utils/apiError";

const OtpVerification = ({
  email,
  initialCooldown = 60,
  onVerified,
  onBack,
}) => {
  const { t, direction } = useLanguage();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialCooldown);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setCooldown((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setError(t("otpInvalidFormat"));
      return;
    }

    setVerifying(true);
    try {
      const res = await api.post("/auth/verify-otp", { email, otp: code });
      setInfo(res.data?.message || t("otpVerified"));
      await onVerified?.();
    } catch (err) {
      setError(getApiErrorMessage(err, t, "otpVerifyError"));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError("");
    setInfo("");
    setResending(true);
    try {
      const res = await api.post("/auth/resend-otp", { email });
      setOtp("");
      setCooldown(initialCooldown);
      setInfo(res.data?.message || t("otpSent"));
    } catch (err) {
      const retryAfter = err?.response?.data?.retryAfterSeconds;
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        setCooldown(retryAfter);
      }
      setError(getApiErrorMessage(err, t, "otpResendError"));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="text-start">
      <div className="text-center mb-4 sm:mb-6">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-red-50 text-[#dc2626] flex items-center justify-center">
          <MailCheck size={28} />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#2d3436] mb-2">
          {t("otpTitle")}
        </h2>
        <p className="text-gray-400 text-xs sm:text-sm">{t("otpSentTo")}</p>
        <p
          className="font-bold text-sm text-[#2d3436] mt-1 break-all"
          dir="ltr"
        >
          {email}
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-3.5 sm:space-y-4">
        <div>
          <label
            htmlFor="otp-code"
            className="block text-xs font-bold text-gray-500 mb-2"
          >
            {t("otpLabel")}
          </label>
          <input
            id="otp-code"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            dir="ltr"
            required
            className="w-full min-w-0 bg-white border-2 border-gray-100 rounded-[12px] py-3.5 px-4 text-center text-2xl font-bold tracking-[0.5em] text-[#2d3436] focus:border-[#dc2626] outline-none transition-all"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="text-[#dc2626] text-xs font-bold break-words flex items-start gap-1.5"
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </p>
        )}
        {info && (
          <p
            role="status"
            className="text-green-700 text-xs font-bold break-words flex items-start gap-1.5"
          >
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{info}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={verifying}
          className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold py-3.5 rounded-[12px] text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-100 disabled:opacity-70 touch-manipulation"
        >
          {verifying ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>{t("verifying")}</span>
            </>
          ) : (
            <span>{t("verifyOtp")}</span>
          )}
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="w-full border-2 border-gray-100 hover:border-[#dc2626]/40 text-[#dc2626] font-bold py-3 rounded-[12px] text-xs sm:text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
        >
          {resending ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <RefreshCw size={16} />
          )}
          <span>
            {resending
              ? t("sendingOtp")
              : cooldown > 0
                ? `${t("resendOtp")} (${cooldown})`
                : t("resendOtp")}
          </span>
        </button>
      </form>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-gray-500 hover:text-[#dc2626] transition-colors"
        >
          <ArrowLeft size={15} className={direction === "rtl" ? "rotate-180" : ""} />
          <span>{t("backToLogin")}</span>
        </button>
      )}
    </div>
  );
};

export default OtpVerification;
