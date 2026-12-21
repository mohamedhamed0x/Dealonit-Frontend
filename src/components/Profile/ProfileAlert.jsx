import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const ProfileAlert = ({ alert, setAlert, isArabic }) => {
  if (!alert.message) return null;

  return (
    <div
      className={`mb-6 flex items-center justify-between rounded-xl p-3.5 text-sm ${
        alert.type === "success"
          ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border border-red-200 bg-red-50 text-red-800"
      }`}
    >
      <div className="flex items-center gap-2">
        {alert.type === "success" ? (
          <CheckCircle2 size={18} />
        ) : (
          <AlertCircle size={18} />
        )}
        {alert.message}
      </div>
      <button
        type="button"
        onClick={() => setAlert({ type: "", message: "" })}
        className="text-slate-400 hover:text-slate-600"
        aria-label={isArabic ? "إغلاق التنبيه" : "Close alert"}
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default ProfileAlert;
