import React, { useEffect, useRef } from "react";
import { CheckCircle2, Sparkles, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const CongratulationsModal = ({
  open,
  title,
  message,
  detail,
  onClose,
}) => {
  const { t, direction } = useLanguage();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const titleId = "congratulations-dialog-title";
  const descriptionId = "congratulations-dialog-description";

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused =
      typeof document !== "undefined" ? document.activeElement : null;
    const previousOverflow =
      typeof document !== "undefined" ? document.body.style.overflow : "";
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current
        ? Array.from(
            dialogRef.current.querySelectorAll(
              'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (typeof document !== "undefined") {
        document.body.style.overflow = previousOverflow;
      }
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      dir={direction}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-red-900/20"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#dc2626] via-red-600 to-rose-700 px-6 pb-10 pt-6 text-white">
          <div className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-14 -start-8 h-32 w-32 rounded-full bg-black/10" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-black tracking-tight">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/15">
                <Sparkles size={15} aria-hidden="true" />
              </span>
              DealOnIt
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="rounded-xl bg-white/15 p-1.5 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="relative mt-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/80 bg-white text-[#dc2626] shadow-lg">
              <CheckCircle2 size={42} strokeWidth={2.5} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="-mt-5 rounded-t-[2rem] bg-white px-6 pb-6 pt-7 text-center">
          <h2
            id={titleId}
            className="text-xl font-black text-slate-900 sm:text-2xl"
          >
            {title}
          </h2>
          <p
            id={descriptionId}
            className="mt-2 text-sm font-semibold leading-6 text-slate-500"
          >
            {message}
          </p>
          {detail && (
            <p className="mx-auto mt-4 line-clamp-2 rounded-2xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-[#b91c1c]">
              {detail}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-2xl bg-[#dc2626] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-red-200 transition hover:bg-red-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2"
          >
            {t("congratsCloseAction")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CongratulationsModal;
