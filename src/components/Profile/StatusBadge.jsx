import React from "react";

const StatusBadge = ({ status, isArabic }) => {
  const statusMap = {
    approved: {
      label: isArabic ? "معتمد" : "Approved",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    pending: {
      label: isArabic ? "قيد المراجعة" : "Under Review",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    rejected: {
      label: isArabic ? "مرفوض" : "Rejected",
      className: "bg-red-50 text-red-700 border-red-200",
    },
    closed: {
      label: isArabic ? "مغلق" : "Closed",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    },
  };

  const current = statusMap[status] || {
    label: status,
    className: "bg-slate-50 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${current.className}`}
    >
      {current.label}
    </span>
  );
};

export default StatusBadge;
