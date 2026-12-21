import { LogIn, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const AuthRequiredModal = ({ onClose }) => {
  const navigate = useNavigate();
  const { direction, language, t } = useLanguage();
  const isAr = language === "ar";

  const handleLogin = () => {
    onClose?.();
    navigate("/login");
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm"
      dir={direction}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-required-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/70 bg-white p-7 text-center shadow-2xl shadow-slate-900/20">
        <button
          type="button"
          onClick={onClose}
          className="absolute end-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          aria-label={t("close")}
        >
          <X size={18} />
        </button>

        <img
          src="/logo.png"
          alt={t("logoAlt")}
          className="mx-auto mb-5 h-35 w-auto max-w-[220px] object-contain"
        />
        <h2
          id="auth-required-title"
          className="mb-3 text-2xl font-black text-slate-900"
        >
          {t("loginRequiredTitle")}
        </h2>
        <p className="mx-auto mb-7 max-w-xs text-sm leading-7 text-slate-500">
          {isAr
            ? "سجل دخولك عشان تقدر تكمل وتستفيد من كل مميزات المنصة."
            : "Log in to continue and unlock all marketplace features."}
        </p>
        <button
          type="button"
          onClick={handleLogin}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:bg-[#b91c1c] active:scale-[0.98]"
        >
          <LogIn size={18} />
          {t("loginRequiredAction")}
        </button>
      </div>
    </div>
  );
};

export default AuthRequiredModal;
