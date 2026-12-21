import React, { useState, useEffect, useMemo } from "react";
import {
  Tag,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  Book,
  Home,
  Smartphone,
  Car,
  Shirt,
  Laptop,
  Coffee,
  Wrench,
  Gamepad2,
  ShoppingBag,
  Gift,
  HeartPulse,
  Sparkles,
  Folder,
} from "lucide-react";
import api from "../../services/axios";
import { useLanguage } from "../../context/LanguageContext";
import { getApiErrorMessage } from "../../utils/apiError";

// خريطة الأيقونات لدعم أسماء الأيقونات المحفوظة في قاعدة البيانات
const ICON_MAP = {
  book: Book,
  home: Home,
  smartphone: Smartphone,
  car: Car,
  shirt: Shirt,
  laptop: Laptop,
  coffee: Coffee,
  wrench: Wrench,
  gamepad: Gamepad2,
  bag: ShoppingBag,
  gift: Gift,
  health: HeartPulse,
  sparkles: Sparkles,
  tag: Tag,
  folder: Folder,
};

// أيقونات سريعة للاختيار المباشر
const POPULAR_ICONS = [
  { id: "book", label: "كتب", Icon: Book },
  { id: "home", label: "عقارات", Icon: Home },
  { id: "car", label: "سيارات", Icon: Car },
  { id: "smartphone", label: "هواتف", Icon: Smartphone },
  { id: "laptop", label: "أجهزة", Icon: Laptop },
  { id: "shirt", label: "أزياء", Icon: Shirt },
  { id: "bag", label: "تسوق", Icon: ShoppingBag },
  { id: "wrench", label: "خدمات", Icon: Wrench },
  { id: "gift", label: "هدايا", Icon: Gift },
  { id: "gamepad", label: "ألعاب", Icon: Gamepad2 },
];

// مكوّن لعرض الأيقونة سواء كانت نص، Emoji، أو اسم أيقونة
const CategoryIcon = ({ icon, className = "size-5" }) => {
  if (!icon) return <Folder className={className} />;
  const MatchedIcon = ICON_MAP[icon.toLowerCase()];
  if (MatchedIcon) return <MatchedIcon className={className} />;
  // في حال كانت الأيقونة Emoji أو نص
  return <span className="text-xl leading-none">{icon}</span>;
};

const ManageCategories = () => {
  const { t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    nameAr: "",
    nameEn: "",
    icon: "tag",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const fetchCategories = async () => {
    try {
      setFetching(true);
      const res = await api.get("/categories");
      setCategories(res.data?.data || res.data || []);
    } catch (err) {
      setMessage({ type: "error", text: getApiErrorMessage(err, t, "categoryFetchError") });
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // الإرسال (إضافة أو تعديل)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nameAr.trim() || !formData.nameEn.trim()) {
      setMessage({
        type: "error",
        text: "يرجى كتابة الاسم بالعربية والإنجليزية",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // إرسال البودي الجديد
      const payload = {
        nameAr: formData.nameAr,
        nameEn: formData.nameEn,
        name: formData.nameAr, // كاحتياط في حال كان الباك إند يعتمد على الحقل القديم
        icon: formData.icon || "tag",
      };

      if (editId) {
        await api.put(`/categories/${editId}`, payload);
        setMessage({ type: "success", text: "تم تحديث التصنيف بنجاح" });
      } else {
        await api.post("/categories", payload);
        setMessage({ type: "success", text: "تم إضافة التصنيف الجديد بنجاح" });
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      setMessage({
        type: "error",
        text: getApiErrorMessage(err, t, "categorySaveError"),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditId(category._id);
    setFormData({
      nameAr: category.nameAr || category.name || "",
      nameEn: category.nameEn || category.name || "",
      icon: category.icon || "tag",
    });
    setMessage({ type: "", text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا التصنيف نهائياً؟")) return;

    try {
      await api.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((cat) => cat._id !== id));
      setMessage({ type: "success", text: "تم حذف التصنيف بنجاح" });
    } catch (err) {
      setMessage({
        type: "error",
        text: getApiErrorMessage(err, t, "categoryDeleteError"),
      });
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({ nameAr: "", nameEn: "", icon: "tag" });
  };

  // تصفية التصنيفات بالبحث
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const query = searchQuery.toLowerCase();
    return categories.filter(
      (c) =>
        c.nameAr?.toLowerCase().includes(query) ||
        c.nameEn?.toLowerCase().includes(query) ||
        c.name?.toLowerCase().includes(query),
    );
  }, [categories, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8" dir="rtl">
      <div className="mx-auto max-w-6xl">
        {/* الترويسة الرئيسية */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#dc2626]">
              لوحة الإدارة
            </span>
            <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-black text-slate-900 md:text-3xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#dc2626]">
                <Tag size={22} />
              </span>
              إدارة التصنيفات
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              إضافة وتعديل الأقسام الرئيسية باللغتين العربية والإنجليزية
            </p>
          </div>

          {/* شريط البحث */}
          <div className="relative w-full md:w-72">
            <Search
              size={18}
              className="absolute end-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث في التصنيفات..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-10 ps-4 text-sm text-slate-800 outline-none transition focus:border-[#dc2626] focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        {/* التنبيهات الموحدة */}
        {message.text && (
          <div
            className={`mb-6 flex items-center justify-between rounded-xl p-4 text-sm ${
              message.type === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {message.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <span className="font-semibold">{message.text}</span>
            </div>
            <button
              onClick={() => setMessage({ type: "", text: "" })}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* كرت النموذج (إضافة / تعديل) */}
          <div className="lg:col-span-1">
            <div
              className={`sticky top-6 rounded-2xl border bg-white p-6 shadow-sm transition-all duration-300 ${
                editId
                  ? "border-red-200 ring-2 ring-red-100"
                  : "border-slate-200/80"
              }`}
            >
              <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    {editId ? "تعديل بيانات القسم" : "إضافة قسم جديد"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {editId
                      ? "قم بتعديل الأسماء والأيقونة"
                      : "أدخل تفاصيل التصنيف"}
                  </p>
                </div>
                {editId && (
                  <button
                    onClick={resetForm}
                    title="إلغاء التعديل"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* معاينة حية سريعة قبل الحفظ */}
              <div className="mb-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3.5">
                <span className="mb-2 block text-[11px] font-bold text-slate-400">
                  معاينة مباشرة (Live Preview):
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#dc2626]">
                    <CategoryIcon icon={formData.icon} className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {formData.nameAr || "اسم القسم بالعربية"}
                    </p>
                    <p className="truncate text-xs font-semibold text-slate-400">
                      {formData.nameEn || "English Name"}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* الاسم بالعربية */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    الاسم بالعربية <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nameAr"
                    value={formData.nameAr}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#dc2626] focus:ring-2 focus:ring-red-100"
                    placeholder="مثال: كتب ومستلزمات مكتبية"
                    required
                  />
                </div>

                {/* الاسم بالإنجليزية */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    الاسم بالإنجليزية (English){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nameEn"
                    value={formData.nameEn}
                    onChange={handleChange}
                    dir="ltr"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#dc2626] focus:ring-2 focus:ring-red-100"
                    placeholder="e.g. Books & Stationery"
                    required
                  />
                </div>

                {/* الأيقونة */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    رمز الأيقونة (Icon identifier / Emoji)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="icon"
                      value={formData.icon}
                      onChange={handleChange}
                      dir="ltr"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#dc2626] focus:ring-2 focus:ring-red-100"
                      placeholder="e.g. book, car, 📱"
                    />
                  </div>

                  {/* منتقي أيقونات سريع بنقرة واحدة */}
                  <div className="mt-2.5">
                    <span className="mb-1.5 block text-[11px] font-semibold text-slate-400">
                      أيقونات سريعة جاهزة:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_ICONS.map(({ id, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({ ...p, icon: id }))
                          }
                          title={id}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition ${
                            formData.icon?.toLowerCase() === id
                              ? "border-[#dc2626] bg-red-50 text-[#dc2626]"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <Icon size={15} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* زر الإرسال */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#dc2626] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b91c1c] disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : editId ? (
                    <Edit2 size={17} />
                  ) : (
                    <Plus size={18} />
                  )}
                  {editId ? "تحديث بيانات التصنيف" : "إضافة وحفظ التصنيف"}
                </button>
              </form>
            </div>
          </div>

          {/* جدول وبطاقات عرض الأقسام */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-800">
                    قائمة التصنيفات المعتمدة
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                    {filteredCategories.length} قسم
                  </span>
                </div>
              </div>

              {fetching ? (
                <div className="flex py-16 justify-center">
                  <Loader2 className="animate-spin text-[#dc2626]" size={32} />
                </div>
              ) : filteredCategories.length === 0 ? (
                <div className="py-16 text-center">
                  <Folder size={40} className="mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-bold text-slate-500">
                    {searchQuery
                      ? "لا توجد نتائج مطابقة لبحثك"
                      : "لا توجد تصنيفات مضافة حتى الآن"}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredCategories.map((cat) => (
                    <div
                      key={cat._id}
                      className="group flex items-center justify-between p-4 transition hover:bg-slate-50/70 md:px-6"
                    >
                      {/* الأيقونة والأسماء */}
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-[#dc2626] transition group-hover:bg-[#dc2626] group-hover:text-white">
                          <CategoryIcon icon={cat.icon} className="size-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">
                            {cat.nameAr || cat.name}
                          </h4>
                          <p
                            className="mt-0.5 text-xs font-semibold text-slate-400"
                            dir="ltr"
                          >
                            {cat.nameEn || "No English name"}
                          </p>
                        </div>
                      </div>

                      {/* شارة الأيقونة والإجراءات */}
                      <div className="flex items-center gap-2">
                        <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500 sm:inline-block">
                          {cat.icon || "tag"}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(cat)}
                            title="تعديل"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(cat._id)}
                            title="حذف"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageCategories;
