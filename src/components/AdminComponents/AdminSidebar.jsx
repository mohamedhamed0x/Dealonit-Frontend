import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Languages,
  Sparkles,
  Coins,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

const AdminSidebar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { direction, language, toggleLanguage, t } = useLanguage();
  const isRTL = direction === "rtl";

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const menuItems = [
    {
      text: language === "ar" ? "لوحة الإعلانات" : "Listings Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/admin",
    },
    {
      text: language === "ar" ? "التصنيفات" : "Categories",
      icon: <Layers size={20} />,
      path: "/categories",
    },
    {
      text: language === "ar" ? "العمولة" : "Commission",
      icon: <Coins size={20} />,
      path: "/admin/commission",
    },
    {
      text: language === "ar" ? "توثيق الحسابات" : "Verifications",
      icon: <ShieldCheck size={20} />,
      path: "/admin/verifications",
    },
    // {
    //   text: language === "ar" ? "المستخدمين" : "Users",
    //   icon: <Users size={20} />,
    //   path: "/admin/users",
    // },
  ];

  const handleLogout = () => {
    if (logout) logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col justify-between bg-white text-slate-800 border-e border-slate-100 shadow-sm select-none">
      {/* القسم العلوي: الشعار وبيانات المشرف */}
      <div>
        {/* الشعار */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-red-500/20">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-900 text-lg tracking-tight">
                  DealOnIt
                </span>
                <span className="bg-red-50 text-[#dc2626] border border-red-200 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                {language === "ar"
                  ? "لوحة التحكم الرئيسية"
                  : "Management Console"}
              </p>
            </div>
          </Link>

          {/* زر إغلاق للموبايل فقط */}
          <button
            onClick={handleDrawerToggle}
            className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* كارت المشرف الحالي */}
        <div className="p-4 mx-3 my-3 rounded-2xl bg-gradient-to-br from-red-50/70 to-rose-50/40 border border-red-100/80 flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 shrink-0 overflow-hidden select-none rounded-xl bg-white border border-red-200 flex items-center justify-center font-black text-red-600 text-base shadow-sm">
              {(user?.data?.name || user?.name || "A").charAt(0).toUpperCase()}
            </div>
            <span className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.data?.name ||
                  user?.name ||
                  (language === "ar" ? "مشرف النظام" : "Super Admin")}
              </p>
              <ShieldCheck size={13} className="text-red-600 flex-shrink-0" />
            </div>
            <p className="text-[10px] font-medium text-red-600/90 truncate uppercase tracking-wider">
              {user?.data?.role || user?.role || "ADMINISTRATOR"}
            </p>
          </div>
        </div>

        {/* عناصر القائمة */}
        <div className="px-3 py-2 space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            {language === "ar" ? "القائمة الرئيسية" : "Main Navigation"}
          </p>
          {menuItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/admin" &&
                location.pathname.startsWith(item.path));

            return (
              <button
                key={item.text}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-200 group ${
                  isActive
                    ? "bg-red-600 text-white shadow-md shadow-red-600/20 translate-x-0.5"
                    : "text-slate-600 hover:text-red-600 hover:bg-red-50/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`${isActive ? "text-white" : "text-slate-400 group-hover:text-red-600 transition-colors"}`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.text}</span>
                </div>
                {isRTL ? (
                  <ChevronLeft
                    size={16}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? "opacity-100" : ""}`}
                  />
                ) : (
                  <ChevronRight
                    size={16}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? "opacity-100" : ""}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* القسم السفلي: تبديل اللغة وتسجيل الخروج */}
      <div className="p-3 border-t border-slate-100 space-y-1.5">
        {/* زر تبديل اللغة */}
        <button
          onClick={toggleLanguage}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Languages size={17} className="text-slate-400" />
            <span>{language === "ar" ? "English" : "العربية"}</span>
          </div>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">
            {language === "ar" ? "EN" : "عربي"}
          </span>
        </button>

        {/* زر تسجيل الخروج */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={17} />
          <span>{language === "ar" ? "تسجيل الخروج" : "Log out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* زر الموبايل لفتح القائمة الجانبية */}
      <button
        onClick={handleDrawerToggle}
        className={`md:hidden fixed top-3.5 ${
          isRTL ? "right-4" : "left-4"
        } z-40 p-2.5 bg-white text-slate-800 rounded-xl shadow-lg border border-slate-200 active:scale-95 transition-all`}
        aria-label="Toggle Menu"
      >
        <Menu size={22} className="text-red-600" />
      </button>

      {/* الـ Drawer للموبايل والشاشات الصغيرة مع خلفية معتمة */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={handleDrawerToggle}
          />
          <div
            className={`relative w-72 max-w-[85vw] h-full z-10 transition-transform duration-300 ease-out shadow-2xl ${
              isRTL ? "mr-auto" : "ml-auto"
            }`}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      {/* الـ Sidebar الثابت للشاشات الكبيرة (Desktop) */}
      <aside className="hidden md:block w-64 lg:w-72 flex-shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
};

export default AdminSidebar;
