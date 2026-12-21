import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileImage,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Upload,
} from "lucide-react";
import api from "../../services/axios";
import { useLanguage } from "../../context/LanguageContext";
import { getApiErrorMessage } from "../../utils/apiError";

const MAX_FILES = 2;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

const STATUS_META = {
  unverified: {
    labelKey: "verificationStatusUnverified",
    icon: ShieldAlert,
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    hintKey: "verificationUnverifiedHint",
  },
  pending: {
    labelKey: "verificationStatusPending",
    icon: Clock3,
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    hintKey: "verificationPendingMessage",
  },
  verified: {
    labelKey: "verificationStatusVerified",
    icon: ShieldCheck,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hintKey: "verificationVerifiedHint",
  },
  rejected: {
    labelKey: "verificationStatusRejected",
    icon: ShieldX,
    badge: "bg-red-50 text-red-700 border-red-200",
    hintKey: "verificationRejectedHint",
  },
};

const formatSize = (bytes) => {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const VerificationSection = ({ user }) => {
  const { t, language, direction } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(user?._id));
  const [loadError, setLoadError] = useState("");
  const [files, setFiles] = useState([]);
  const [inputKey, setInputKey] = useState(0);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user?._id) return undefined;
    let active = true;
    api
      .get("/users/verification", { params: { lang: language } })
      .then((res) => {
        if (active) {
          setData(res.data?.data || null);
          setLoadError("");
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(getApiErrorMessage(err, t, "verificationLoadError"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?._id, language, t]);

  const status = data?.status || "unverified";
  const meta = STATUS_META[status] || STATUS_META.unverified;
  const StatusIcon = meta.icon;
  const canSubmit =
    data?.canSubmit ?? (status === "unverified" || status === "rejected");

  const resetFileInput = () => {
    setFiles([]);
    setInputKey((key) => key + 1);
  };

  const handleFilesChange = (event) => {
    setFormError("");
    setSuccessMessage("");
    const selected = Array.from(event.target.files || []);
    if (selected.length === 0) {
      setFiles([]);
      return;
    }
    if (selected.length > MAX_FILES) {
      setFormError(t("verificationFileLimitError"));
      resetFileInput();
      return;
    }
    if (selected.some((file) => !ACCEPTED_TYPES.includes(file.type))) {
      setFormError(t("verificationFileTypeError"));
      resetFileInput();
      return;
    }
    if (selected.some((file) => file.size > MAX_FILE_SIZE)) {
      setFormError(t("verificationFileSizeError"));
      resetFileInput();
      return;
    }
    setFiles(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    if (files.length === 0) {
      setFormError(t("verificationFileRequired"));
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("documents", file));

    setSubmitting(true);
    try {
      const res = await api.post("/users/verification", formData, {
        params: { lang: language },
      });
      const nextData = res.data?.data || { status: "pending", canSubmit: false };
      setData(nextData);
      resetFileInput();
      setSuccessMessage(t("verificationSubmitted"));
    } catch (err) {
      setFormError(getApiErrorMessage(err, t, "verificationSubmitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      dir={direction}
      className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="verification-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#dc2626]">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2
              id="verification-heading"
              className="text-base font-black text-slate-900"
            >
              {t("verificationTitle")}
            </h2>
          </div>
        </div>

        {!loading && !loadError && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.badge}`}
          >
            <StatusIcon size={14} />
            {t(meta.labelKey)}
          </span>
        )}
      </div>

      {loading && (
        <div className="mt-5 flex items-center gap-2 text-xs font-bold text-slate-400">
          <Loader2 size={16} className="animate-spin" />
          {t("loadingListings")}
        </div>
      )}

      {!loading && loadError && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-xs font-bold text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{loadError}</span>
        </p>
      )}

      {!loading && !loadError && (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
          {status === "unverified" && (
            <p className="text-xs font-semibold leading-relaxed text-slate-500">
              {t("verificationUnverifiedHint")}
            </p>
          )}

          {status === "rejected" && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              <p className="font-bold">
                {t("verificationRejectedReason")}{" "}
                <span className="font-semibold">
                  {data?.rejectionReason || "—"}
                </span>
              </p>
              <p className="mt-1 text-red-600/90">{t("verificationRejectedHint")}</p>
            </div>
          )}

          {status === "pending" && (
            <p className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-bold text-blue-700">
              <Clock3 size={16} className="mt-0.5 shrink-0" />
              <span>{t("verificationPendingMessage")}</span>
            </p>
          )}

          {successMessage && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700"
            >
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </p>
          )}

          {formError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </p>
          )}

          {canSubmit && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="verification-documents"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  {t("verificationUploadLabel")}
                </label>
                <input
                  key={inputKey}
                  id="verification-documents"
                  name="documents"
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  onChange={handleFilesChange}
                  disabled={submitting}
                  className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs font-semibold text-slate-600 file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#dc2626] file:px-3 file:py-2 file:text-xs file:font-bold file:text-white hover:border-red-300 focus:outline-none focus:ring-2 focus:ring-red-100"
                />
                <p className="mt-2 text-[11px] font-semibold text-slate-400">
                  {t("verificationFileHint")}
                </p>
              </div>

              {files.length > 0 && (
                <ul className="space-y-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${file.size}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileImage size={15} className="shrink-0 text-[#dc2626]" />
                        <span className="truncate">{file.name}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatSize(file.size)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-5 py-3 text-xs font-black text-white shadow-sm transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  {submitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Upload size={16} />
                  )}
                  <span>
                    {submitting
                      ? t("verificationSubmitting")
                      : t("verificationSubmit")}
                  </span>
                </button>
                {files.length > 0 && (
                  <span className="text-xs font-semibold text-slate-500">
                    {t("verificationFilesSelected")(files.length)}
                  </span>
                )}
              </div>
            </form>
          )}

          {!canSubmit && status === "verified" && (
            <p className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <ShieldCheck size={16} />
              {t("verificationVerifiedHint")}
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default VerificationSection;
