import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Eye,
  FileImage,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  X,
  XCircle,
} from "lucide-react";
import api from "../../services/axios";
import { useLanguage } from "../../context/LanguageContext";
import { getApiErrorMessage } from "../../utils/apiError";

const STATUS_META = {
  pending: {
    labelKey: "verificationStatusPending",
    icon: Clock3,
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  verified: {
    labelKey: "verificationStatusVerified",
    icon: CheckCircle2,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  rejected: {
    labelKey: "verificationStatusRejected",
    icon: XCircle,
    badge: "bg-red-50 text-red-700 border-red-200",
  },
};

const FILTERS = ["pending", "verified", "rejected", "all"];

const filterLabelKey = (filter) => {
  if (filter === "all") return "adminVerificationsFilterAll";
  return `verificationStatus${filter.charAt(0).toUpperCase()}${filter.slice(1)}`;
};

const formatDate = (value, language) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(
      language === "ar" ? "ar-SA-u-nu-latn" : "en-US",
      { dateStyle: "medium", timeStyle: "short" },
    ).format(date);
  } catch {
    return date.toLocaleString();
  }
};

const formatSize = (bytes) => {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const ManageVerifications = () => {
  const { t, language, direction } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [activeFilter, setActiveFilter] = useState("pending");
  const [successMessage, setSuccessMessage] = useState("");

  // Review modal: { type: "approve" | "reject", request }
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Document preview modal: { request, document }
  const [preview, setPreview] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/admin/verification-requests", { params: { lang: language } })
      .then((res) => {
        if (!active) return;
        setRequests(Array.isArray(res.data?.data) ? res.data.data : []);
        setLoadError("");
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            getApiErrorMessage(err, t, "adminVerificationsLoadError"),
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      active = false;
    };
  }, [language, reloadToken, t]);

  useEffect(() => {
    if (!preview) return undefined;
    let active = true;
    let objectUrl = "";
    const { request, document: doc } = preview;
    api
      .get(
        `/admin/verification-requests/${request.id}/documents/${doc.id}`,
        { responseType: "blob", params: { lang: language } },
      )
      .then((res) => {
        if (!active) return;
        const blob =
          res.data instanceof Blob
            ? res.data
            : new Blob([res.data], {
                type: doc.mimeType || "image/jpeg",
              });
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
        setPreviewError("");
      })
      .catch((err) => {
        if (active) {
          setPreviewError(
            getApiErrorMessage(err, t, "adminVerificationsDocumentLoadError"),
          );
        }
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [preview, language, t]);

  const counts = useMemo(() => {
    const base = { all: requests.length, pending: 0, verified: 0, rejected: 0 };
    requests.forEach((item) => {
      if (base[item.status] !== undefined) base[item.status] += 1;
    });
    return base;
  }, [requests]);

  const filteredRequests = useMemo(
    () =>
      activeFilter === "all"
        ? requests
        : requests.filter((item) => item.status === activeFilter),
    [activeFilter, requests],
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setReloadToken((token) => token + 1);
  };

  const openReview = (type, request) => {
    setSuccessMessage("");
    setReason("");
    setReviewError("");
    setReviewTarget({ type, request });
  };

  const closeReview = () => {
    if (submitting) return;
    setReviewTarget(null);
    setReason("");
    setReviewError("");
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!reviewTarget) return;
    const decision = reviewTarget.type === "approve" ? "approve" : "reject";
    const trimmedReason = reason.trim();
    if (decision === "reject") {
      if (!trimmedReason) {
        setReviewError(t("adminVerificationsReasonRequired"));
        return;
      }
      if (trimmedReason.length > 1000) {
        setReviewError(t("adminVerificationsReasonTooLong"));
        return;
      }
    }

    setSubmitting(true);
    setReviewError("");
    try {
      const payload =
        decision === "reject"
          ? { decision, reason: trimmedReason }
          : { decision };
      const res = await api.put(
        `/admin/verification-requests/${reviewTarget.request.id}/review`,
        payload,
        { params: { lang: language } },
      );
      const updated = res.data?.data;
      if (updated?.id) {
        setRequests((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
      }
      setSuccessMessage(
        decision === "approve"
          ? t("adminVerificationsApprovedSuccess")
          : t("adminVerificationsRejectedSuccess"),
      );
      setReviewTarget(null);
      setReason("");
    } catch (err) {
      setReviewError(
        getApiErrorMessage(err, t, "adminVerificationsReviewError"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openPreview = (request, document) => {
    setPreviewUrl("");
    setPreviewError("");
    setPreviewLoading(true);
    setPreview({ request, document });
  };

  const closePreview = () => {
    setPreview(null);
    setPreviewUrl("");
    setPreviewError("");
    setPreviewLoading(false);
  };

  const isReject = reviewTarget?.type === "reject";

  return (
    <div dir={direction} className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#dc2626]">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 sm:text-2xl">
              {t("adminVerificationsTitle")}
            </h1>
            <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">
              {t("adminVerificationsSubtitle")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:border-red-200 hover:text-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : undefined}
          />
          {t("adminVerificationsRefresh")}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#dc2626] text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-red-200 hover:text-[#dc2626]"
              }`}
            >
              <span>{t(filterLabelKey(filter))}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {counts[filter]}
              </span>
            </button>
          );
        })}
      </div>

      {successMessage && (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>
        </p>
      )}

      {loading && (
        <div className="mt-10 flex items-center justify-center gap-2 text-sm font-bold text-slate-400">
          <Loader2 size={18} className="animate-spin" />
          {t("loading")}
        </div>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {!loading && !loadError && filteredRequests.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm font-bold text-slate-400">
          {t("adminVerificationsEmpty")}
        </div>
      )}

      {!loading && !loadError && filteredRequests.length > 0 && (
        <div className="mt-5 space-y-4">
          {filteredRequests.map((request) => {
            const statusMeta =
              STATUS_META[request.status] || STATUS_META.pending;
            const StatusIcon = statusMeta.icon;
            const user = request.user || {};
            return (
              <article
                key={request.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-black text-slate-900 sm:text-base">
                      {user.name || "—"}
                    </h2>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
                      <span dir="ltr">{user.email || "—"}</span>
                      <span dir="ltr">{user.phone || "—"}</span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${statusMeta.badge}`}
                  >
                    <StatusIcon size={13} />
                    {t(statusMeta.labelKey)}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-2 text-[11px] font-semibold text-slate-500 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex flex-wrap gap-1">
                    <dt className="text-slate-400">
                      {t("adminVerificationsSubmittedAt")}
                    </dt>
                    <dd>{formatDate(request.createdAt, language)}</dd>
                  </div>
                  {request.reviewedAt && (
                    <div className="flex flex-wrap gap-1">
                      <dt className="text-slate-400">
                        {t("adminVerificationsReviewedAt")}
                      </dt>
                      <dd>{formatDate(request.reviewedAt, language)}</dd>
                    </div>
                  )}
                  {request.reviewedBy?.name && (
                    <div className="flex flex-wrap gap-1">
                      <dt className="text-slate-400">
                        {t("adminVerificationsReviewedBy")}
                      </dt>
                      <dd>{request.reviewedBy.name}</dd>
                    </div>
                  )}
                </dl>

                {request.status === "rejected" && (
                  <p className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <span className="font-bold">
                      {t("verificationRejectedReason")}{" "}
                    </span>
                    <span className="font-semibold">
                      {request.rejectionReason || t("adminVerificationsNoReason")}
                    </span>
                  </p>
                )}

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-black text-slate-700">
                    {t("adminVerificationsDocuments")}
                  </h3>
                  {request.documents?.length ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {request.documents.map((doc, index) => (
                        <li key={doc.id || index}>
                          <button
                            type="button"
                            onClick={() => openPreview(request, doc)}
                            className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#dc2626]"
                          >
                            <FileImage size={15} className="shrink-0" />
                            <span className="truncate">
                              {doc.originalName || t("adminVerificationsViewDocument")}
                            </span>
                            <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                              {formatSize(doc.size)}
                            </span>
                            <Eye size={14} className="shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs font-semibold text-slate-400">
                      {t("adminVerificationsNoDocuments")}
                    </p>
                  )}
                </div>

                {request.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => openReview("approve", request)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black text-white shadow-sm transition-colors hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={15} />
                      {t("adminVerificationsApprove")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openReview("reject", request)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2.5 text-xs font-black text-white shadow-sm transition-colors hover:bg-[#b91c1c]"
                    >
                      <ShieldX size={15} />
                      {t("adminVerificationsReject")}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="review-dialog-title"
                className="text-base font-black text-slate-900"
              >
                {t(
                  isReject
                    ? "adminVerificationsRejectTitle"
                    : "adminVerificationsApproveTitle",
                )}
              </h2>
              <button
                type="button"
                onClick={closeReview}
                disabled={submitting}
                aria-label={t("close")}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-xs font-semibold leading-relaxed text-slate-600">
              {t(
                isReject
                  ? "adminVerificationsRejectMessage"
                  : "adminVerificationsApproveMessage",
              )}
            </p>
            <p className="mt-2 text-xs font-bold text-slate-800">
              {reviewTarget.request.user?.name || "—"}
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
              {isReject && (
                <div>
                  <label
                    htmlFor="rejection-reason"
                    className="mb-2 block text-xs font-bold text-slate-700"
                  >
                    {t("adminVerificationsReasonLabel")}
                  </label>
                  <textarea
                    id="rejection-reason"
                    value={reason}
                    onChange={(event) => {
                      setReason(event.target.value);
                      if (reviewError) setReviewError("");
                    }}
                    rows={4}
                    maxLength={1000}
                    placeholder={t("adminVerificationsReasonPlaceholder")}
                    disabled={submitting}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
                  />
                </div>
              )}

              {reviewError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{reviewError}</span>
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeReview}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {t("adminVerificationsCancel")}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black text-white shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isReject
                      ? "bg-[#dc2626] hover:bg-[#b91c1c]"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {submitting && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  {submitting
                    ? t("adminVerificationsProcessing")
                    : t(
                        isReject
                          ? "adminVerificationsConfirmReject"
                          : "adminVerificationsConfirmApprove",
                      )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("adminVerificationsDocumentAlt")}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-4 shadow-xl sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-black text-slate-900">
                  {preview.document.originalName ||
                    t("adminVerificationsDocumentAlt")}
                </h2>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                  {preview.request.user?.name || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={closePreview}
                aria-label={t("close")}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-3 flex min-h-[220px] flex-1 items-center justify-center overflow-auto rounded-xl bg-slate-50 p-3">
              {previewLoading && (
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Loader2 size={16} className="animate-spin" />
                  {t("adminVerificationsDocumentLoading")}
                </div>
              )}
              {!previewLoading && previewError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 text-xs font-bold text-red-700"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{previewError}</span>
                </p>
              )}
              {!previewLoading && !previewError && previewUrl && (
                <img
                  src={previewUrl}
                  alt={t("adminVerificationsDocumentAlt")}
                  className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVerifications;
