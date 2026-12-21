import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Car,
  Tv,
  Smartphone,
  Home,
  Wrench,
  Shirt,
  Dog,
  Briefcase,
  Hammer,
  Baby,
  Bike,
  BookOpen,
  Sparkles,
  Tag,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { getCategoryName } from "../../utils/category";

 const ICON_MAP = {
  all: LayoutGrid,
  car: Car,
  tv: Tv,
  mobile: Smartphone,
  home: Home,
  wrench: Wrench,
  tools: Hammer,
  shirt: Shirt,
  fashion: Shirt,
  dog: Dog,
  pets: Dog,
  briefcase: Briefcase,
  jobs: Briefcase,
  services: Sparkles,
  baby: Baby,
  bike: Bike,
  sports: Bike,
  book: BookOpen,
};

const CategoryBar = ({ categories = [], activeCat = "all", setActiveCat }) => {
  const scrollRef = useRef(null);
  const { direction, language } = useLanguage() || {
    direction: "rtl",
    language: "ar",
  };
  const isRTL = direction === "rtl" || language === "ar";

  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);

  // اختيار الأيقونة الصحيحة
  const renderIcon = (iconName, isActive) => {
    const cleanKey = String(iconName || "")
      .toLowerCase()
      .trim();
    const IconComponent = ICON_MAP[cleanKey] || Tag;
    return (
      <IconComponent
        size={17}
        strokeWidth={isActive ? 2.2 : 1.8}
        className={
          isActive
            ? "text-white"
            : "text-slate-400 group-hover:text-[#dc2626] transition-colors"
        }
      />
    );
  };

  // فحص حالة السكرول لإظهار الأسهم وظلال التلاشي
  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (isRTL) {
      const current = Math.abs(scrollLeft);
      setCanScrollStart(current > 5);
      setCanScrollEnd(current < maxScroll - 5);
    } else {
      setCanScrollStart(scrollLeft > 5);
      setCanScrollEnd(scrollLeft < maxScroll - 5);
    }
  }, [isRTL]);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [categories, checkScroll]);

  const handleScroll = (offset) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: isRTL ? -offset : offset,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 300);
    }
  };

  // استخراج الاسم المناسب حسب لغة الموقع
  const getCatTitle = (cat) => {
    if (!cat) return "";
    if (cat._id === "all") return isRTL ? "الكل" : "All";
    return getCategoryName(cat, language);
  };

  return (
    <div className="bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
      {/* العرض متطابق مع رأس الصفحة max-w-5xl */}
      <div className="max-w-5xl mx-auto relative px-4">
        {/* سهم التمرير للبداية */}
        {canScrollStart && (
          <button
            type="button"
            onClick={() => handleScroll(-220)}
            className="hidden md:flex absolute start-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white shadow-md border border-slate-200/80 items-center justify-center text-slate-600 hover:text-[#dc2626] hover:bg-slate-50 transition-all"
            aria-label="Scroll start"
          >
            {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        )}

        {/* سهم التمرير للنهاية */}
        {canScrollEnd && (
          <button
            type="button"
            onClick={() => handleScroll(220)}
            className="hidden md:flex absolute end-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white shadow-md border border-slate-200/80 items-center justify-center text-slate-600 hover:text-[#dc2626] hover:bg-slate-50 transition-all"
            aria-label="Scroll end"
          >
            {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        )}

        {/* تأثير تلاشي الحواف الجانبية الناعم */}
        {canScrollStart && (
          <div className="pointer-events-none absolute start-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10 rtl:bg-gradient-to-l" />
        )}
        {canScrollEnd && (
          <div className="pointer-events-none absolute end-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 rtl:bg-gradient-to-r" />
        )}

        {/* شريط الأزرار */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex items-center gap-2 overflow-x-auto py-2.5 px-1 no-scrollbar scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {categories.map((cat) => {
            const catId = cat._id || cat.id || cat.slug;
            // فحص الفئة النشطة بدقة سواء كانت id أو slug أو name
            const isActive =
              activeCat === catId ||
              activeCat === cat.slug ||
              activeCat === cat.name ||
              (cat._id === "all" &&
                (activeCat === "all" ||
                  activeCat === "الكل" ||
                  activeCat === "All"));

            return (
              <button
                key={catId}
                type="button"
                onClick={() => setActiveCat(cat._id)}
                className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-xl whitespace-nowrap text-xs font-bold transition-all duration-200 flex-shrink-0 active:scale-95 ${
                  isActive
                    ? "bg-[#dc2626] text-white shadow-sm shadow-red-500/20 border border-[#dc2626]"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/70"
                }`}
              >
                <span>{renderIcon(cat.icon, isActive)}</span>
                <span className="tracking-wide text-xs">
                  {getCatTitle(cat)}
                </span>

                {cat.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-md font-semibold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {cat.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;
