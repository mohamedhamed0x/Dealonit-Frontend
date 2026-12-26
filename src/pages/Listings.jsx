import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api from "../services/axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  LayoutGrid,
  List as ListIcon,
  RotateCcw,
  ArrowUpDown,
  Inbox,
} from "lucide-react";

import CategoryBar from "../components/ListingComponents/CategoryBar";
import ListingCard from "../components/ListingComponents/ListingCard";
import { useLanguage } from "../context/LanguageContext";
import { getCategoryName } from "../utils/category";
import {
  buildListingParams,
  mergeListings,
  parseListingPage,
} from "../utils/listingQuery";

const SEARCH_DEBOUNCE_MS = 400;

const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const requestRef = useRef(null);

  // نستخدم "all" كمعرّف ثابت لا يتأثر بتغيير اللغة
  const [activeCat, setActiveCat] = useState("all");
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("list");

  const navigate = useNavigate();
  const { t, direction, language } = useLanguage() || {};
  const isRTL = direction === "rtl" || language === "ar";

  const translate = (key, arText, enText) => {
    const val = t ? t(key) : null;
    if (val && val !== key) return val;
    return isRTL ? arText : enText;
  };

  // جلب الفئات مرة واحدة
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        const rawCategories = res.data?.data || res.data || [];

        // إضافة فئة "الكل" كأول عنصر مع الحفاظ على كامل بيانات الفئات (nameAr, nameEn, slug)
        setCategories([
          {
            _id: "all",
            name: "All",
            nameEn: "All",
            nameAr: "الكل",
            icon: "all",
          },
          ...rawCategories.filter((c) => c.isActive !== false),
        ]);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // تأخير البحث حتى يتوقف المستخدم عن الكتابة لتقليل الطلبات على الخادم
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(searchQuery.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // البحث والفئة والترتيب والصفحات تتم كلها على الخادم
  const loadPage = useCallback(
    async (targetPage) => {
      // إلغاء الطلب السابق حتى لا تستبدل نتيجة قديمة نتيجة أحدث
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;

      const isFirstPage = targetPage === 1;
      setLoading(isFirstPage);
      setLoadingMore(!isFirstPage);
      setLoadError(false);

      try {
        const res = await api.get("/listings", {
          params: buildListingParams({
            page: targetPage,
            search: debouncedSearch,
            category: activeCat,
            sortBy,
          }),
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const result = parseListingPage(res.data);
        setListings((prev) =>
          isFirstPage ? result.items : mergeListings(prev, result.items),
        );
        setTotal(result.total);
        setHasMore(result.hasMore);
        setPage(targetPage);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error fetching listings:", err);
        if (isFirstPage) {
          setListings([]);
          setTotal(0);
          setHasMore(false);
        }
        setLoadError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, activeCat, sortBy],
  );

  useEffect(() => {
    loadPage(1);
    return () => requestRef.current?.abort();
  }, [loadPage]);

  // اسم الفئة المحددة حالياً للعرض في التقرير الصغير
  const currentCategoryLabel = useMemo(() => {
    if (activeCat === "all") return translate("all", "الكل", "All");
    const found = categories.find(
      (c) =>
        c._id === activeCat || c.slug === activeCat || c.name === activeCat,
    );
    if (!found) return activeCat;
    return getCategoryName(found, language);
  }, [activeCat, categories, isRTL, language]);

  // إعادة ضبط الفلاتر
  const handleResetFilters = () => {
    setActiveCat("all");
    setSearchQuery("");
    setDebouncedSearch("");
    setSortBy("newest");
  };

  return (
    <div
      className="bg-[#f8fafc] min-h-screen pb-16 font-sans antialiased text-slate-800"
      dir={direction}
    >
      {/* رأس الصفحة العصري */}
      <div className="bg-white border-b border-slate-100 shadow-sm pt-4 pb-3">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>
                  {translate(
                    "exploreListings",
                    "سوق الإعلانات والعروض",
                    "Explore Listings",
                  )}
                </span>
                <span className="text-xs bg-red-50 text-[#dc2626] font-extrabold px-2 py-0.5 rounded-full border border-red-100">
                  {total} {translate("ads", "إعلان", "ads")}
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {translate(
                  "subTitle",
                  "تصفح أحدث المنتجات والخدمات المعروضة بأفضل الأسعار",
                  "Find the best deals and items listed near you",
                )}
              </p>
            </div>

            {/* أزرار التبديل Grid / List */}
            <div className="flex items-center gap-1 self-start sm:self-auto bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === "list"
                    ? "bg-white text-[#dc2626] shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title={translate("listView", "عرض قائمة", "List view")}
              >
                <ListIcon size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === "grid"
                    ? "bg-white text-[#dc2626] shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title={translate("gridView", "عرض شبكة", "Grid view")}
              >
                <LayoutGrid size={16} />
              </button>
            </div>
          </div>

          {/* شريط البحث والترتيب */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            <div className="relative w-full flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={translate(
                  "searchPlaceholder",
                  "ابحث عن سلعة، ماركة، أو مدينة...",
                  "Search items, brands, or cities...",
                )}
                className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-sm text-slate-800 placeholder-slate-400 py-2.5 px-10 rounded-xl border border-slate-200/80 focus:border-[#dc2626] focus:ring-2 focus:ring-red-500/10 transition-all outline-none"
              />
              <Search
                size={18}
                className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                  isRTL ? "right-3.5" : "left-3.5"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className={`absolute top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-200/60 rounded-full w-4 h-4 flex items-center justify-center ${
                    isRTL ? "left-3" : "right-3"
                  }`}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-48">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none bg-slate-50 text-xs font-bold text-slate-700 py-2.5 px-8 rounded-xl border border-slate-200/80 focus:border-[#dc2626] outline-none cursor-pointer"
                >
                  <option value="newest">
                    {translate("sortNewest", "الأحدث أولاً", "Newest First")}
                  </option>
                  <option value="priceAsc">
                    {translate(
                      "sortPriceAsc",
                      "السعر: من الأقل للأعلى",
                      "Price: Low to High",
                    )}
                  </option>
                  <option value="priceDesc">
                    {translate(
                      "sortPriceDesc",
                      "السعر: من الأعلى للأقل",
                      "Price: High to Low",
                    )}
                  </option>
                </select>
                <ArrowUpDown
                  size={14}
                  className={`absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none ${
                    isRTL ? "right-3" : "left-3"
                  }`}
                />
              </div>

              {(searchQuery || activeCat !== "all" || sortBy !== "newest") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="p-2.5 bg-red-50 text-[#dc2626] hover:bg-red-100 rounded-xl transition-colors flex-shrink-0"
                  title={translate(
                    "resetFilters",
                    "إعادة ضبط الفلاتر",
                    "Reset Filters",
                  )}
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* شريط الفئات: تمرير الكائنات كاملة وبدون فقدان nameAr أو nameEn */}
      <CategoryBar
        categories={categories}
        activeCat={activeCat}
        setActiveCat={setActiveCat}
      />

      <main className="max-w-5xl mx-auto px-3 sm:px-4 mt-4">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-3 px-1">
          <span>
            {translate("showing", "عرض", "Showing")}{" "}
            <strong className="text-slate-700 font-bold">
              {listings.length}
            </strong>{" "}
            {translate("of", "من", "of")}{" "}
            <strong className="text-slate-700 font-bold">{total}</strong>{" "}
            {translate("results", "نتيجة", "results")}
          </span>
          {activeCat !== "all" && (
            <span className="bg-red-50 text-[#dc2626] px-2 py-0.5 rounded-md font-bold">
              {currentCategoryLabel}
            </span>
          )}
        </div>

        {loading ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4"
                : "flex flex-col gap-3"
            }
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-100 shadow-sm animate-pulse flex flex-row gap-3 sm:gap-4"
              >
                <div className="w-28 h-28 sm:w-36 sm:h-36 bg-slate-200 rounded-xl flex-shrink-0" />
                <div className="flex flex-col justify-between flex-1 py-1">
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-5 bg-red-100 rounded w-1/3 mt-2" />
                  </div>
                  <div className="h-3 bg-slate-100 rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError && listings.length === 0 ? (
          <div
            role="alert"
            className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto mt-8"
          >
            <p className="text-sm font-bold text-slate-800 mb-4">
              {translate(
                "listingsLoadError",
                "تعذر تحميل الإعلانات",
                "Could not load listings",
              )}
            </p>
            <button
              type="button"
              onClick={() => loadPage(1)}
              className="px-5 py-2.5 rounded-xl bg-[#dc2626] hover:bg-red-700 text-white text-xs font-bold transition-all active:scale-95"
            >
              {translate("tryAgain", "إعادة المحاولة", "Try again")}
            </button>
          </div>
        ) : (
          <div>
            <AnimatePresence>
              {listings.length > 0 ? (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4"
                      : "flex flex-col gap-3"
                  }
                >
                  {listings.map((listing, index) => (
                    <motion.div
                      key={listing._id || listing.id || index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: Math.min(index * 0.03, 0.25) }}
                    >
                      <ListingCard
                        listing={listing}
                        viewMode={viewMode}
                        onClick={() =>
                          navigate(`/listing/${listing._id || listing.id}`)
                        }
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center max-w-lg mx-auto mt-8"
                >
                  <div className="w-20 h-20 rounded-full bg-red-50 text-[#dc2626] flex items-center justify-center mb-4">
                    <Inbox size={40} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">
                    {translate(
                      "noListingsTitle",
                      "لم نجد أي إعلانات تطابق بحثك",
                      "No listings found",
                    )}
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xs mb-6">
                    {translate(
                      "noListingsDesc",
                      "جرب تغيير كلمات البحث أو اختر فئة مختلفة لمشاهدة المزيد من العروض المتاحة.",
                      "Try changing your search terms or picking another category to explore available items.",
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#dc2626] hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-500/20 transition-all active:scale-95"
                  >
                    <RotateCcw size={14} />
                    <span>
                      {translate(
                        "viewAllAds",
                        "عرض جميع الإعلانات",
                        "View All Listings",
                      )}
                    </span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {hasMore && (
              <div className="flex flex-col items-center gap-2 mt-6">
                {loadError && (
                  <p role="alert" className="text-xs text-[#dc2626]">
                    {translate(
                      "loadMoreError",
                      "تعذر تحميل المزيد من الإعلانات",
                      "Could not load more listings",
                    )}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => loadPage(page + 1)}
                  disabled={loadingMore}
                  className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-[#dc2626] hover:bg-red-50 text-sm font-bold shadow-sm transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loadingMore
                    ? translate("loadingMore", "جاري التحميل...", "Loading...")
                    : translate("loadMore", "عرض المزيد", "Load more")}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Listings;
