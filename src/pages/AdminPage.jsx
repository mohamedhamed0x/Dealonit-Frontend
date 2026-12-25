import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getCategoryName } from "../utils/category";
import { resolveImageUrl } from "../utils/imageUrl";
import { getApiErrorMessage } from "../utils/apiError";
import { getListingSellerPhone } from "../utils/sellerPhone";
import { formatMinorToSar } from "../utils/commission";
import {
  formatPricingDate,
  getPricingModelLabelKey,
} from "../utils/pricing";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Eye,
  RefreshCw,
  Package,
  Sparkles,
  Phone,
  MessageCircle,
  AlertTriangle,
  User,
  Filter,
  Check,
  X,
  ExternalLink,
  Lock,
} from "lucide-react";

const formatAdminMinor = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  const numeric = Number(value);
  return Number.isSafeInteger(numeric) ? formatMinorToSar(numeric) : "—";
};

const formatAdminDate = (value, language) =>
  value ? formatPricingDate(value, language) : "—";

const FinancialSummaryPanel = ({ listing, language, t }) => {
  const summary = listing?.financialSummary || null;
  const pricingModel = summary?.pricingModel ?? listing?.pricingModel ?? null;
  const prepaid = summary?.prepaidPricing ?? listing?.prepaidPricing ?? null;
  const closure = summary?.closure || null;
  const payments =
    summary?.payments ||
    (summary?.latestPayment ? [summary.latestPayment] : []);
  const amanahAcknowledged =
    summary?.amanahAcknowledged ??
    (typeof listing?.amanahAcknowledged === "boolean"
      ? listing.amanahAcknowledged
      : null);
  const amanahAcknowledgedAt =
    summary?.amanahAcknowledgedAt ?? listing?.amanahAcknowledgedAt ?? null;
  const activatedAt = summary?.activatedAt ?? listing?.activatedAt ?? null;
  const expiresAt = summary?.expiresAt ?? listing?.expiresAt ?? null;

  const rows = [];
  rows.push({
    label: t("adminPricingOption"),
    value: pricingModel
      ? t(getPricingModelLabelKey(pricingModel))
      : t("adminLegacyUnclassified"),
  });
  if (prepaid) {
    rows.push({
      label: t("adminPrepaidBase"),
      value: `${formatAdminMinor(prepaid.baseAmountMinor)} ${t("currency")}`,
      ltr: true,
    });
    rows.push({
      label: t("adminPrepaidVat"),
      value: `${formatAdminMinor(prepaid.vatAmountMinor)} ${t("currency")} (${prepaid.vatRatePercent ?? 15}%)`,
      ltr: true,
    });
    rows.push({
      label: t("adminPrepaidTotal"),
      value: `${formatAdminMinor(prepaid.totalAmountMinor)} ${t("currency")}`,
      ltr: true,
    });
    if (prepaid.paidDays !== undefined || prepaid.freeDays !== undefined) {
      rows.push({
        label: t("adminPrepaidDurationLabel"),
        value: `${prepaid.paidDays ?? 90} + ${prepaid.freeDays ?? 10} = ${prepaid.totalDays ?? 100}`,
      });
    }
  }
  if (pricingModel && typeof amanahAcknowledged === "boolean") {
    rows.push({
      label: t("adminAmanahAck"),
      value: amanahAcknowledged
        ? t("adminAmanahAckYes")
        : t("adminAmanahAckNo"),
    });
  }
  if (amanahAcknowledgedAt) {
    rows.push({
      label: t("adminAmanahAckAt"),
      value: formatAdminDate(amanahAcknowledgedAt, language),
    });
  }
  if (activatedAt) {
    rows.push({
      label: t("pricingActivatedAt"),
      value: formatAdminDate(activatedAt, language),
    });
  }
  if (expiresAt) {
    rows.push({
      label: t("pricingExpiresAt"),
      value: formatAdminDate(expiresAt, language),
    });
  }
  rows.push({
    label: t("adminClosureType"),
    value: closure?.closureType || t("adminClosureNone"),
  });
  rows.push({
    label: t("adminClosureStatus"),
    value: closure?.status || t("adminClosureNone"),
  });
  if (closure) {
    if (closure.actualSalePriceMinor !== null && closure.actualSalePriceMinor !== undefined) {
      rows.push({
        label: t("adminActualSalePrice"),
        value: `${formatAdminMinor(closure.actualSalePriceMinor)} ${t("currency")}`,
        ltr: true,
      });
    }
    if (
      closure.commissionRatePercent !== null &&
      closure.commissionRatePercent !== undefined
    ) {
      rows.push({
        label: t("pricingPostSaleRate"),
        value: `${closure.commissionRatePercent}%`,
      });
    }
    if (
      closure.commissionAmountMinor !== null &&
      closure.commissionAmountMinor !== undefined
    ) {
      rows.push({
        label: t("adminCommissionAmount"),
        value: `${formatAdminMinor(closure.commissionAmountMinor)} ${closure.commissionCurrency || t("currency")}`,
        ltr: true,
      });
    }
    if (closure.closedAt) {
      rows.push({
        label: t("closed"),
        value: formatAdminDate(closure.closedAt, language),
      });
    }
  }
  if (listing?.createdAt) {
    rows.push({
      label: t("adminCreatedAt"),
      value: formatAdminDate(listing.createdAt, language),
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <h4 className="mb-2.5 text-xs font-black text-slate-800">
        {t("adminFinancialTitle")}
      </h4>
      <dl className="grid gap-x-4 gap-y-1.5 text-[11px] sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-2"
          >
            <dt className="font-semibold text-slate-500">{row.label}</dt>
            <dd
              dir={row.ltr ? "ltr" : undefined}
              className="text-end font-bold text-slate-800 break-words"
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 border-t border-slate-200 pt-3">
        <p className="mb-2 text-[11px] font-black text-slate-700">
          {t("adminPaymentsHistory")}
        </p>
        {payments.length === 0 ? (
          <p className="text-[11px] font-semibold text-slate-400">
            {t("adminNoPayments")}
          </p>
        ) : (
          <div className="space-y-2">
            {payments.map((payment, index) => (
              <div
                key={payment.id || `${payment.invoiceId || "payment"}-${index}`}
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-slate-800">
                    {formatAdminMinor(payment.amountMinor)}{" "}
                    {payment.currency || t("currency")}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      payment.status === "paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : ["failed", "canceled", "expired"].includes(
                              payment.status,
                            )
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {t(
                      PAYMENT_STATUS_LABEL_KEYS[payment.status] ||
                        "paymentStatusPending",
                    )}
                  </span>
                </div>
                <dl className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminPaymentPurpose")}</dt>
                    <dd className="font-bold text-slate-700">
                      {payment.paymentPurpose || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminPaymentProvider")}</dt>
                    <dd className="font-bold text-slate-700">
                      {payment.provider || "myfatoorah"} /{" "}
                      {payment.environment || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminInvoiceId")}</dt>
                    <dd dir="ltr" className="truncate font-bold text-slate-700">
                      {payment.invoiceId || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminPaymentId")}</dt>
                    <dd dir="ltr" className="truncate font-bold text-slate-700">
                      {payment.paymentId || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminTransactionRef")}</dt>
                    <dd dir="ltr" className="truncate font-bold text-slate-700">
                      {payment.transactionReference || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminTrackId")}</dt>
                    <dd dir="ltr" className="truncate font-bold text-slate-700">
                      {payment.trackId || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">{t("adminPaidAt")}</dt>
                    <dd className="font-bold text-slate-700">
                      {formatAdminDate(
                        payment.paidAt || payment.createdAt,
                        language,
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const PAYMENT_STATUS_LABEL_KEYS = {
  initiated: "paymentStatusInitiated",
  pending: "paymentStatusPending",
  paid: "paymentStatusPaid",
  failed: "paymentStatusFailed",
  canceled: "paymentStatusCanceled",
  expired: "paymentStatusExpired",
};

const Admin = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [selectedListing, setSelectedListing] = useState(null); // للمودال السريع
  const [deleteTargetId, setDeleteTargetId] = useState(null); // لمودال تأكيد الحذف
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const { user } = useAuth();
  const { direction, language, t } = useLanguage();
  const isRTL = direction === "rtl";
  const adminId = user?._id || user?.id || null;
  const selectedSellerPhone = getListingSellerPhone(selectedListing);
  const requestSeq = useRef(0);

  const fetchListings = useCallback(async () => {
    const requestId = ++requestSeq.current;
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/admin/listings");
      if (requestId !== requestSeq.current) return;
      setListings(res.data?.data || []);
    } catch (err) {
      if (requestId !== requestSeq.current) return;
      setListings([]);
      setSelectedListing(null);
      setError(getApiErrorMessage(err, t, "listingFetchError"));
    } finally {
      if (requestId === requestSeq.current) setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setListings([]);
      setSelectedListing(null);
      setDeleteTargetId(null);
      setError("");
      fetchListings();
    };
    load();
    return () => {
      active = false;
      requestSeq.current += 1;
    };
  }, [adminId, fetchListings]);

  // الموافقة على الإعلان
  const handleApprove = async (id) => {
    try {
      setActionLoadingId(id);
      await api.put(`/admin/listings/${id}/approved`);
      setListings((prev) =>
        prev.map((l) => (l._id === id ? { ...l, status: "approved" } : l)),
      );
      if (selectedListing?._id === id) {
        setSelectedListing((prev) => ({ ...prev, status: "approved" }));
      }
    } catch (err) {
      alert(getApiErrorMessage(err, t, "approveError"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // رفض الإعلان
  const handleReject = async (id) => {
    try {
      setActionLoadingId(id);
      await api.put(`/admin/listings/${id}/reject`);
      setListings((prev) =>
        prev.map((l) => (l._id === id ? { ...l, status: "rejected" } : l)),
      );
      if (selectedListing?._id === id) {
        setSelectedListing((prev) => ({ ...prev, status: "rejected" }));
      }
    } catch (err) {
      alert(getApiErrorMessage(err, t, "rejectError"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // تأكيد وتنفيذ الحذف
  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      setActionLoadingId(deleteTargetId);
      await api.delete(`/admin/listings/${deleteTargetId}`);
      setListings((prev) => prev.filter((l) => l._id !== deleteTargetId));
      if (selectedListing?._id === deleteTargetId) {
        setSelectedListing(null);
      }
      setDeleteTargetId(null);
    } catch (err) {
      alert(getApiErrorMessage(err, t, "deleteError"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // إحصائيات سريعة للبطاقات العلوية
  const stats = useMemo(() => {
    const total = listings.length;
    const pending = listings.filter(
      (l) => !l.status || l.status === "pending",
    ).length;
    const approved = listings.filter((l) => l.status === "approved").length;
    const rejected = listings.filter((l) => l.status === "rejected").length;
    const closed = listings.filter((l) => l.status === "closed").length;
    return { total, pending, approved, rejected, closed };
  }, [listings]);

  // التصفية والبحث
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "pending"
            ? !item.status || item.status === "pending"
            : item.status === statusFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.category?.name?.toLowerCase().includes(q) ||
        item.userId?.name?.toLowerCase().includes(q) ||
        item.userId?.email?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [listings, statusFilter, searchQuery]);

  return (
    <div
      className="min-h-screen bg-slate-50/60 pb-16 pt-14 md:pt-4 px-3 sm:px-6 lg:px-8"
      dir={direction}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t("adminDashboard")}
            </h1>
            <span className="bg-red-100 text-red-600 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
              {listings.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
            {t("manageListings")}
          </p>
        </div>

        {/* زر التحديث السريع */}
        <button
          onClick={fetchListings}
          disabled={loading}
          className="self-start md:self-auto flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 text-xs font-bold rounded-xl border border-slate-200/80 shadow-sm transition-all duration-200 active:scale-95"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin text-red-600" : ""}
          />
          <span>{language === "ar" ? "تحديث البيانات" : "Refresh Data"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        {/* Total */}
        <div
          onClick={() => setStatusFilter("all")}
          className={`cursor-pointer bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
            statusFilter === "all"
              ? "border-red-500 ring-2 ring-red-500/10"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              {language === "ar" ? "إجمالي الإعلانات" : "Total Listings"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Package size={17} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {stats.total}
          </div>
        </div>

        {/* Pending */}
        <div
          onClick={() => setStatusFilter("pending")}
          className={`cursor-pointer bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
            statusFilter === "pending"
              ? "border-amber-500 ring-2 ring-amber-500/10"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-700">
              {t("pending")}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock size={17} className="animate-pulse" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600">
            {stats.pending}
          </div>
        </div>

        {/* Approved */}
        <div
          onClick={() => setStatusFilter("approved")}
          className={`cursor-pointer bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
            statusFilter === "approved"
              ? "border-emerald-500 ring-2 ring-emerald-500/10"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-700">
              {t("approved")}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={17} />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">
            {stats.approved}
          </div>
        </div>

        {/* Rejected */}
        <div
          onClick={() => setStatusFilter("rejected")}
          className={`cursor-pointer bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
            statusFilter === "rejected"
              ? "border-red-500 ring-2 ring-red-500/10"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-red-700">
              {t("rejected")}
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <XCircle size={17} />
            </div>
          </div>
          <div className="text-2xl font-black text-red-600">
            {stats.rejected}
          </div>
        </div>

        {/* Closed */}
        <div
          onClick={() => setStatusFilter("closed")}
          className={`cursor-pointer bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
            statusFilter === "closed"
              ? "border-slate-500 ring-2 ring-slate-500/10"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600">
              {t("closed")}
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Lock size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-700">
            {stats.closed}
          </div>
        </div>
      </div>

      {/* 3. Search & Tabs Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* شريط البحث المباشر */}
        <div className="relative w-full md:w-80">
          <Search
            size={18}
            className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
              isRTL ? "right-3.5" : "left-3.5"
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === "ar"
                ? "ابحث بالإعلان، البائع، التصنيف..."
                : "Search by title, seller, category..."
            }
            className={`w-full py-2 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:bg-white transition-all ${
              isRTL ? "pr-10 pl-4" : "pl-10 pr-4"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 ${
                isRTL ? "left-3" : "right-3"
              }`}
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* أزرار التبويب حسب الحالة */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {[
            {
              id: "all",
              label: language === "ar" ? "الكل" : "All",
              count: stats.total,
            },
            { id: "pending", label: t("pending"), count: stats.pending },
            { id: "approved", label: t("approved"), count: stats.approved },
            { id: "rejected", label: t("rejected"), count: stats.rejected },
            { id: "closed", label: t("closed"), count: stats.closed },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-red-600 text-white shadow-sm shadow-red-500/20"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  statusFilter === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. رسالة الخطأ لو وجدت */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6 text-xs font-bold flex items-center gap-2">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {/* 5. حالة التحميل */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-10 h-10 border-4 border-red-100 border-t-red-600 rounded-full animate-spin mb-3"></div>
          <p className="text-slate-500 text-xs font-bold">
            {language === "ar"
              ? "جاري تحميل وتحديث الإعلانات..."
              : "Loading listings..."}
          </p>
        </div>
      ) : filteredListings.length === 0 ? (
        /* في حالة عدم وجود نتائج */
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center shadow-sm">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-red-600">
            <Package size={28} />
          </div>
          <h3 className="text-slate-800 font-bold text-base mb-1">
            {t("noListings")}
          </h3>
          <p className="text-slate-400 text-xs">
            {searchQuery
              ? language === "ar"
                ? "لا توجد نتائج مطابقة لبحثك الحالي"
                : "No listings match your search criteria"
              : language === "ar"
                ? "لم يتم إضافة أي إعلانات في هذا القسم حتى الآن"
                : "No listings available under this category"}
          </p>
        </div>
      ) : (
        <>
          {/* 6. Desktop Table View (شاشات الكمبيوتر) */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-[11px] font-extrabold uppercase tracking-wider">
                    <th className="px-5 py-4 text-start">{t("image")}</th>
                    <th className="px-5 py-4 text-start">{t("title")}</th>
                    <th className="px-5 py-4 text-start">{t("category")}</th>
                    <th className="px-5 py-4 text-start">{t("price")}</th>
                    <th className="px-5 py-4 text-start">{t("user")}</th>
                    <th className="px-5 py-4 text-center">{t("status")}</th>
                    <th className="px-5 py-4 text-center">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredListings.map((listing) => {
                    const isPending =
                      !listing.status || listing.status === "pending";
                    const isApproved = listing.status === "approved";
                    const isRejected = listing.status === "rejected";
                    const isClosed = listing.status === "closed";

                    const imageSource = resolveImageUrl(listing.images?.[0]);

                    return (
                      <tr
                        key={listing._id}
                        className="hover:bg-red-50/30 transition-colors group"
                      >
                        {/* الصورة */}
                        <td className="px-5 py-3.5">
                          <div
                            onClick={() => setSelectedListing(listing)}
                            className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 cursor-pointer relative group-hover:shadow-md transition-shadow"
                          >
                            <img
                              src={imageSource}
                              alt={listing.title}
                              className="h-full w-full object-contain object-center"
                              onError={(e) => {
                                e.target.src =
                                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='%23cbd5e1'%3E%3Crect width='100' height='100' fill='%23f1f5f9'/%3E%3C/svg%3E";
                              }}
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                              <Eye size={16} />
                            </div>
                          </div>
                        </td>

                        {/* العنوان والوصف */}
                        <td className="px-5 py-3.5 max-w-xs">
                          <div
                            onClick={() => setSelectedListing(listing)}
                            className="font-bold text-slate-800 hover:text-red-600 transition-colors cursor-pointer truncate"
                            title={listing.title}
                          >
                            {listing.title}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            {listing.description || "—"}
                          </div>
                          {listing.pricingModel && (
                            <span className="mt-1 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                              {t(getPricingModelLabelKey(listing.pricingModel))}
                            </span>
                          )}
                        </td>

                        {/* التصنيف */}
                        <td className="px-5 py-3.5">
                          <span className="inline-block bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-lg text-[11px]">
                            {getCategoryName(listing.category, language) ||
                              t("generalCategory")}
                          </span>
                        </td>

                        {/* السعر */}
                        <td className="px-5 py-3.5">
                          <span className="font-black text-[#dc2626] text-sm">
                            {Number(listing.price || 0).toLocaleString()}
                          </span>
                          <span className="text-[10px] font-bold text-red-500 ms-1">
                            {t("currency")}
                          </span>
                        </td>

                        {/* بيانات البائع */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 shrink-0 select-none overflow-hidden rounded-full bg-red-100 text-red-600 font-black text-xs flex items-center justify-center">
                              {listing.userId?.name?.charAt(0) || "U"}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-800 text-[11px] truncate max-w-[120px]">
                                {listing.userId?.name || t("user")}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[120px]">
                                {listing.userId?.email || ""}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* الحالة */}
                        <td className="px-5 py-3.5 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : isRejected
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : isClosed
                                    ? "bg-slate-100 text-slate-700 border border-slate-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isApproved
                                  ? "bg-emerald-500"
                                  : isRejected
                                    ? "bg-red-500"
                                    : isClosed
                                      ? "bg-slate-500"
                                      : "bg-amber-500 animate-ping"
                              }`}
                            />
                            {isApproved
                              ? t("approved")
                              : isRejected
                                ? t("rejected")
                                : isClosed
                                  ? t("closed")
                                  : t("pending")}
                          </span>
                        </td>

                        {/* الإجراءات */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* زر معاينة سريعة */}
                            <button
                              onClick={() => setSelectedListing(listing)}
                              title={
                                language === "ar"
                                  ? "معاينة الإعلان"
                                  : "Quick View"
                              }
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Eye size={16} />
                            </button>

                            {/* زر الموافقة */}
                            <button
                              disabled={
                                isApproved ||
                                isClosed ||
                                (listing.pricingModel === "PREPAID" &&
                                  listing.status !== "approved") ||
                                actionLoadingId === listing._id
                              }
                              onClick={() => handleApprove(listing._id)}
                              title={
                                listing.pricingModel === "PREPAID" &&
                                listing.status !== "approved"
                                  ? t("pricingPendingPaymentBadge")
                                  : t("approve")
                              }
                              className={`p-2 rounded-xl font-bold transition-all ${
                                isApproved ||
                                isClosed ||
                                (listing.pricingModel === "PREPAID" &&
                                  listing.status !== "approved")
                                  ? "text-slate-300 cursor-not-allowed"
                                  : "text-emerald-600 hover:bg-emerald-50 active:scale-95"
                              }`}
                            >
                              <Check size={16} />
                            </button>

                            {/* زر الرفض */}
                            <button
                              disabled={
                                isRejected ||
                                isClosed ||
                                actionLoadingId === listing._id
                              }
                              onClick={() => handleReject(listing._id)}
                              title={t("reject")}
                              className={`p-2 rounded-xl font-bold transition-all ${
                                isRejected || isClosed
                                  ? "text-slate-300 cursor-not-allowed"
                                  : "text-amber-600 hover:bg-amber-50 active:scale-95"
                              }`}
                            >
                              <X size={16} />
                            </button>

                            {/* زر الحذف */}
                            <button
                              disabled={isClosed}
                              onClick={() => setDeleteTargetId(listing._id)}
                              title={t("delete")}
                              className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors active:scale-95 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 7. Mobile Card View (شاشات الموبايل والتابلت) */}
          <div className="lg:hidden space-y-3">
            {filteredListings.map((listing) => {
              const isPending = !listing.status || listing.status === "pending";
              const isApproved = listing.status === "approved";
              const isRejected = listing.status === "rejected";
              const isClosed = listing.status === "closed";

              const imageSource = resolveImageUrl(listing.images?.[0]);

              return (
                <div
                  key={listing._id}
                  className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex flex-col gap-3"
                >
                  <div className="flex gap-3">
                    <img
                      src={imageSource}
                      alt={listing.title}
                      onClick={() => setSelectedListing(listing)}
                      className="h-20 w-20 flex-shrink-0 cursor-pointer rounded-xl bg-slate-100 object-contain object-center"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                            {getCategoryName(listing.category, language) ||
                              t("generalCategory")}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-700"
                                : isRejected
                                  ? "bg-red-50 text-red-700"
                                  : isClosed
                                    ? "bg-slate-100 text-slate-700"
                                    : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {isApproved
                              ? t("approved")
                              : isRejected
                                ? t("rejected")
                                : isClosed
                                  ? t("closed")
                                  : t("pending")}
                          </span>
                        </div>
                        <h4
                          onClick={() => setSelectedListing(listing)}
                          className="font-bold text-slate-900 text-xs line-clamp-1 cursor-pointer"
                        >
                          {listing.title}
                        </h4>
                        {listing.pricingModel && (
                          <span className="mt-1 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">
                            {t(getPricingModelLabelKey(listing.pricingModel))}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-base font-black text-[#dc2626]">
                          {Number(listing.price || 0).toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold text-red-500">
                          {t("currency")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* معلومات البائع والأزرار للموبايل */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500 truncate max-w-[120px]">
                      {listing.userId?.name || t("user")}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedListing(listing)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold"
                      >
                        {language === "ar" ? "معاينة" : "View"}
                      </button>
                      <button
                        disabled={
                          isApproved ||
                          isClosed ||
                          (listing.pricingModel === "PREPAID" &&
                            listing.status !== "approved")
                        }
                        onClick={() => handleApprove(listing._id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                          isApproved ||
                          isClosed ||
                          (listing.pricingModel === "PREPAID" &&
                            listing.status !== "approved")
                            ? "bg-slate-50 text-slate-300"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {t("approve")}
                      </button>
                      <button
                        disabled={isRejected || isClosed}
                        onClick={() => handleReject(listing._id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                          isRejected || isClosed
                            ? "bg-slate-50 text-slate-300"
                            : "bg-amber-600 text-white"
                        }`}
                      >
                        {t("reject")}
                      </button>
                      <button
                        disabled={isClosed}
                        onClick={() => setDeleteTargetId(listing._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* 8. Quick Preview Modal (نافذة المعاينة السريعة للإعلان) */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 relative">
            {/* زر الإغلاق */}
            <button
              onClick={() => setSelectedListing(null)}
              className="absolute top-4 end-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
            >
              <X size={18} />
            </button>

            {/* محتوى الإعلان */}
            <div className="space-y-4">
              {/* صورة الإعلان */}
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={resolveImageUrl(selectedListing.images?.[0])}
                  alt={selectedListing.title}
                  className="h-full w-full object-contain object-center"
                />
              </div>

              {/* العنوان والتصنيف */}
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="bg-red-50 text-red-600 text-xs font-bold px-2.5 py-0.5 rounded-md">
                    {getCategoryName(selectedListing.category, language) ||
                      t("generalCategory")}
                  </span>
                  {selectedListing.condition && (
                    <span className="bg-slate-100 text-slate-700 text-xs font-bold px-2.5 py-0.5 rounded-md">
                      {selectedListing.condition}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  {selectedListing.title}
                </h2>
              </div>

              {/* السعر */}
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-[#dc2626]">
                  {Number(selectedListing.price || 0).toLocaleString()}
                </span>
                <span className="text-sm font-bold text-red-500">
                  {t("currency")}
                </span>
              </div>

              {/* الوصف */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 mb-1">
                  {t("description")}
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedListing.description ||
                    (language === "ar"
                      ? "لا يوجد وصف مدخل"
                      : "No description provided")}
                </p>
              </div>

              {/* تفاصيل البائع ووسائل التواصل */}
              <div className="p-3.5 rounded-xl border border-red-100 bg-red-50/40 flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div className="w-10 h-10 shrink-0 select-none overflow-hidden rounded-full bg-red-100 text-red-600 flex items-center justify-center font-black">
                    {selectedListing.userId?.name?.charAt(0) || "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-800">
                      {selectedListing.userId?.name || t("user")}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      {selectedListing.userId?.email || ""}
                    </div>
                    {selectedSellerPhone && (
                      <div
                        dir="ltr"
                        className="truncate text-[11px] font-semibold text-slate-500 tabular-nums"
                      >
                        {selectedSellerPhone}
                      </div>
                    )}
                  </div>
                </div>

                {/* أزرار الاتصال إن توفرت */}
                <div className="flex items-center gap-1.5">
                  {selectedSellerPhone && (
                    <a
                      href={`tel:${selectedSellerPhone}`}
                      className="p-2 rounded-xl bg-white text-slate-700 hover:text-red-600 border border-slate-200 shadow-sm"
                      title={`${t("callSeller")}: ${selectedSellerPhone}`}
                      aria-label={`${t("callSeller")}: ${selectedSellerPhone}`}
                    >
                      <Phone size={15} />
                    </a>
                  )}
                  {selectedListing.whatsapp && (
                    <a
                      href={`https://wa.me/${selectedListing.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                      title="WhatsApp"
                    >
                      <MessageCircle size={15} />
                    </a>
                  )}
                </div>
              </div>

              {/* Pricing option and payment lifecycle inspection */}
              <FinancialSummaryPanel
                listing={selectedListing}
                language={language}
                t={t}
              />

              {/* أزرار الإجراء السريع في المودال */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  disabled={
                    selectedListing.status === "approved" ||
                    selectedListing.status === "closed" ||
                    (selectedListing.pricingModel === "PREPAID" &&
                      selectedListing.status !== "approved")
                  }
                  onClick={() => handleApprove(selectedListing._id)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    selectedListing.status === "approved" ||
                    selectedListing.status === "closed" ||
                    (selectedListing.pricingModel === "PREPAID" &&
                      selectedListing.status !== "approved")
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                  }`}
                >
                  {t("approve")}
                </button>
                <button
                  disabled={
                    selectedListing.status === "rejected" ||
                    selectedListing.status === "closed"
                  }
                  onClick={() => handleReject(selectedListing._id)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    selectedListing.status === "rejected" ||
                    selectedListing.status === "closed"
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                  }`}
                >
                  {t("reject")}
                </button>
                <button
                  disabled={selectedListing.status === "closed"}
                  onClick={() => {
                    setDeleteTargetId(selectedListing._id);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {t("delete")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. Modern Custom Delete Modal (تأكيد الحذف الراقي) */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">
              {language === "ar" ? "تأكيد حذف الإعلان" : "Confirm Delete"}
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {t("confirmDelete")}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                {language === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-500/20 transition-all"
              >
                {language === "ar" ? "نعم، حذف الآن" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
