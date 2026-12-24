import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Phone,
  UserPlus,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Home,
} from "lucide-react";
import api from "../services/axios";
import { useLanguage } from "../context/LanguageContext";
import { getApiErrorMessage } from "../utils/apiError";
import OtpVerification from "../components/OtpVerification";
import {
  isValidSaudiPhone,
  normalizeSaudiPhone,
} from "../utils/saudiPhone";

const inputClass =
  "w-full min-w-0 bg-gray-50 border border-gray-100 text-gray-900 text-base sm:text-sm rounded-2xl focus:ring-2 focus:ring-red-100 focus:bg-white focus:border-[#dc2626] block ps-11 pe-4 py-3.5 sm:py-4 transition-all outline-none";
const iconClass =
  "absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#dc2626] transition-colors";

const Register = () => {
  const { t, direction } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const normalizedPhone = normalizeSaudiPhone(form.phone);
    if (!isValidSaudiPhone(normalizedPhone)) {
      setError(t("phoneInvalid"));
      return;
    }
    setLoading(true);

    try {
      await api.post("/auth/register", { ...form, phone: normalizedPhone });
      setError("");
      setPendingEmail(form.email.trim().toLowerCase());
    } catch (err) {
      setError(getApiErrorMessage(err, t, "registerError"));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = () => {
    setPendingEmail("");
    setSuccess(t("accountCreated"));
    setTimeout(() => navigate("/login"), 1500);
  };

  return (
    <div
      className="min-h-screen bg-[#f4f7f6] flex items-center justify-center px-3 py-6 sm:p-4 sm:py-12"
      dir={direction}
    >
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
          <Link
            to="/"
            className="max-w-[58%] sm:max-w-[65%]"
            aria-label="DealOnIt"
          >
            <img
              src="/logo.png"
              alt="DealOnIt"
              className="h-10 sm:h-12 md:h-16 w-auto max-w-full object-contain bg-white rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-sm"
            />
          </Link>
          <Link
            to="/listings"
            className="inline-flex items-center gap-1 sm:gap-1.5 bg-white hover:bg-gray-50 text-[#dc2626] font-bold text-[11px] sm:text-xs md:text-sm px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-sm border border-gray-100 transition-colors shrink-0"
          >
            <Home size={16} />
            <span>{t("home")}</span>
          </Link>
        </div>

        <div className="bg-white rounded-[20px] sm:rounded-[2.5rem] shadow-2xl shadow-red-100/40 p-5 sm:p-8 md:p-10 border border-gray-50 relative">
          {pendingEmail ? (
            <OtpVerification
              email={pendingEmail}
              initialCooldown={60}
              onVerified={handleOtpVerified}
              onBack={() => {
                setPendingEmail("");
                setError("");
              }}
            />
          ) : (
            <>
          {/* التنبيهات */}
          {error && (
            <div
              role="alert"
              className="mb-5 sm:mb-6 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl flex items-start gap-3"
            >
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <span className="text-xs font-bold break-words leading-relaxed">
                {error}
              </span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 sm:mb-6 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-2xl flex items-start gap-3"
            >
              <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
              <span className="text-xs font-bold break-words leading-relaxed">
                {success}
              </span>
            </div>
          )}

          <h2 className="text-xl sm:text-2xl font-black text-gray-800 mb-5 sm:mb-8">
            {t("newAccount")}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* الاسم */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs font-bold text-gray-400 ms-2">
                {t("fullName")}
              </label>
              <div className="relative group">
                <div className={iconClass}>
                  <User size={18} />
                </div>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder={t("namePlaceholder")}
                  required
                />
              </div>
            </div>

            {/* البريد */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs font-bold text-gray-400 ms-2">
                {t("email")}
              </label>
              <div className="relative group">
                <div className={iconClass}>
                  <Mail size={18} />
                </div>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="example@mail.com"
                  required
                />
              </div>
            </div>

            {/* رقم الهاتف */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs font-bold text-gray-400 ms-2">
                {t("phone")}
              </label>
              <div className="relative group">
                <div className={iconClass}>
                  <Phone size={18} />
                </div>
                <input
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  pattern="05[0-9]{8}"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder={t("phonePlaceholder")}
                  required
                />
              </div>
            </div>

            {/* كلمة المرور */}
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs font-bold text-gray-400 ms-2">
                {t("password")}
              </label>
              <div className="relative group">
                <div className={iconClass}>
                  <Lock size={18} />
                </div>
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* زر الإنشاء */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-black py-3.5 sm:py-4 rounded-2xl text-sm sm:text-base transition-all shadow-lg shadow-red-200 flex items-center justify-center gap-2 group disabled:opacity-70 mt-2 touch-manipulation"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{t("createAccount")}</span>
                  <UserPlus
                    size={20}
                    className="group-hover:scale-110 transition-transform"
                  />
                </>
              )}
            </button>
          </form>

          {/* العودة لتسجيل الدخول */}
          <div className="mt-6 sm:mt-10 text-center border-t border-gray-100 pt-5 sm:pt-8">
            <p className="text-gray-400 text-xs sm:text-sm font-medium">
              {t("haveAccount")}
            </p>
            <Link
              to="/login"
              className="mt-2 inline-flex items-center gap-2 text-[#dc2626] font-black text-sm sm:text-base hover:gap-3 transition-all"
            >
              <ArrowLeft size={18} className="rtl:rotate-180" />
              <span>{t("loginNow")}</span>
            </Link>
          </div>
            </>
          )}
        </div>

        {/* شروط الاستخدام */}
        <p className="px-2 sm:px-8 text-center text-gray-400 text-[10px] mt-5 sm:mt-8 leading-relaxed">
          {t("termsAgreementPrefix")}{" "}
          <Link to="/terms" className="text-[#dc2626] underline">
            {t("termsOfUse")}
          </Link>{" "}
          {t("termsAgreementMiddle")}{" "}
          <Link to="/privacy" className="text-[#dc2626] underline">
            {t("privacyPolicy")}
          </Link>{" "}
          {t("termsAgreementSuffix")}
        </p>
      </div>
    </div>
  );
};

export default Register;
