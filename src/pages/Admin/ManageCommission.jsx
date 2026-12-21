import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Loader2,
  RefreshCw,
  Save,
} from "lucide-react";
import api from "../../services/axios";
import { useLanguage } from "../../context/LanguageContext";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  formatCommissionDate,
  formatMinorToSar,
  parseSarToMinor,
} from "../../utils/commission";

const ManageCommission = () => {
  const { t, language, direction } = useLanguage();
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/admin/commission", { params: { lang: language } }),
      api.get("/admin/commission/history", { params: { lang: language } }),
    ])
      .then(([currentRes, historyRes]) => {
        if (!active) return;
        setCurrent(currentRes.data?.data || null);
        setHistory(
          Array.isArray(historyRes.data?.data) ? historyRes.data.data : [],
        );
        setLoadError("");
      })
      .catch((err) => {
        if (active) {
          setLoadError(getApiErrorMessage(err, t, "adminCommissionLoadError"));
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

  const refresh = () => {
    setRefreshing(true);
    setReloadToken((value) => value + 1);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    const parsed = parseSarToMinor(amount);
    if (!parsed.valid) {
      setFormError(t(parsed.key));
      return;
    }
    setSaving(true);
    try {
      await api.put(
        "/admin/commission",
        { amountMinor: parsed.amountMinor },
        { params: { lang: language } },
      );
      setAmount("");
      setSuccessMessage(t("adminCommissionSaved"));
      setReloadToken((value) => value + 1);
    } catch (err) {
      setFormError(
        getApiErrorMessage(err, t, "adminCommissionSaveError"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f8fafc] px-4 py-8 md:px-8"
      dir={direction}
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 md:text-3xl">
              {t("adminCommissionTitle")}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              {t("adminCommissionSubtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            {t("adminCommissionRefresh")}
          </button>
        </div>

        {loadError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-[#dc2626]" size={32} />
          </div>
        ) : (
          <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                <Coins size={18} className="text-[#dc2626]" />
                {t("adminCommissionCurrent")}
              </div>
              {current ? (
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="text-3xl font-black text-slate-900">
                      {formatMinorToSar(current.amountMinor)}{" "}
                      <span className="text-base font-bold text-slate-400">
                        {current.currency || "SAR"}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">
                        {t("adminCommissionActive")}
                      </span>
                      <span>
                        {t("adminCommissionVersion")}: {current.version}
                      </span>
                      <span>
                        {t("adminCommissionCreatedAt")}:{" "}
                        {formatCommissionDate(current.createdAt, language)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                  {t("adminCommissionNotConfigured")}
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-sm font-black text-slate-900">
                {t("adminCommissionSetTitle")}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t("adminCommissionSetHint")}
              </p>
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <label
                  htmlFor="commission-amount"
                  className="block text-xs font-bold text-slate-500"
                >
                  {t("adminCommissionAmountSar")}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="commission-amount"
                    name="amount"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setFormError("");
                      setSuccessMessage("");
                    }}
                    placeholder={t("adminCommissionAmountPlaceholder")}
                    aria-invalid={formError ? "true" : undefined}
                    aria-describedby={
                      formError ? "commission-amount-error" : undefined
                    }
                    className="w-full flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving
                      ? t("adminCommissionSaving")
                      : t("adminCommissionSave")}
                  </button>
                </div>
                {formError && (
                  <p
                    id="commission-amount-error"
                    role="alert"
                    className="text-xs font-semibold text-red-600"
                  >
                    {formError}
                  </p>
                )}
                {successMessage && (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 size={15} />
                    {successMessage}
                  </p>
                )}
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-sm font-black text-slate-900">
                {t("adminCommissionHistory")}
              </h2>
              {history.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500">
                  {t("adminCommissionHistoryEmpty")}
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {history.map((item) => (
                    <li
                      key={item.id || `${item.version}-${item.createdAt}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-black text-slate-900">
                          {formatMinorToSar(item.amountMinor)}{" "}
                          {item.currency || "SAR"}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                          {t("adminCommissionVersion")} {item.version}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {item.isActive
                            ? t("adminCommissionActive")
                            : t("adminCommissionInactive")}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">
                        {t("adminCommissionCreatedAt")}:{" "}
                        {formatCommissionDate(item.createdAt, language)}
                        {!item.isActive && item.deactivatedAt && (
                          <>
                            {" · "}
                            {t("adminCommissionDeactivatedAt")}:{" "}
                            {formatCommissionDate(
                              item.deactivatedAt,
                              language,
                            )}
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCommission;
