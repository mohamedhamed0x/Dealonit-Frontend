// import React from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import {
//   Home,
//   Plus,
//   Bell,
//   MessageSquare,
//   Heart,
//   ArrowLeft,
//   LogOut,
//   LogIn,
//   Languages,
//   Search,
// } from "lucide-react";
// import AdminSidebar from "./AdminComponents/AdminSidebar";
// import AuthRequiredModal from "./AuthRequiredModal";
// import { useAuth } from "../context/AuthContext";
// import { useLanguage } from "../context/LanguageContext";
// const Layout = ({ children }) => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user, loading, logout } = useAuth();
//   const { direction, t, toggleLanguage, language } = useLanguage();
//   const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
//   const isAdmin = user?.role === "admin";
//   const isMainPage = location.pathname === "/listings";
//   const isListingDetails = location.pathname.startsWith("/listings/");
//   const isChatPage = location.pathname.startsWith("/chat");
//   const isAr = language === "ar";
//   if (loading) return null;

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   const navigateToProtected = (path) => {
//     if (!user) {
//       setIsAuthModalOpen(true);
//       return;
//     }

//     navigate(path);
//   };

//   const navItems = [
//     { icon: <Home size={20} />, label: t("home"), path: "/listings" },
//     {
//       icon: <Bell size={20} />,
//       label: t("notifications"),
//       path: "/notifications",
//       protected: true,
//     },
//     {
//       icon: <Heart size={20} />,
//       label: t("favorites"),
//       path: "/favorites",
//       protected: true,
//     },
//     {
//       icon: <MessageSquare size={20} />,
//       label: t("messages"),
//       path: "/messages",
//       protected: true,
//     },
//   ];

//   console.log(user);

//   return (
//     <div
//       className="min-h-screen flex bg-white font-sans text-slate-900 antialiased"
//       dir={direction}
//     >
//       {isAdmin && <AdminSidebar />}

//       {!isAdmin && (
//         <aside className="hidden md:flex w-64 bg-white border-e border-slate-100 flex-col sticky top-0 h-screen z-20 select-none">
//           {/* الشعار */}
//           <div
//             className="h-20 flex items-center justify-center px-6 border-b border-slate-100 cursor-pointer"
//             onClick={() => navigate("/listings")}
//           >
//             <img
//               src="/logo.png"
//               alt={t("logoAlt") || "Logo"}
//               className="h-9 w-auto max-w-full object-contain transition-transform hover:scale-105"
//             />
//           </div>

//           <div className="p-4 pb-2">
//             <button
//               onClick={() => navigateToProtected("/add-listing")}
//               className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-bold text-sm shadow-sm shadow-red-500/25 transition-all duration-150"
//             >
//               <Plus size={19} strokeWidth={2.5} />
//               <span>{t("addListing")}</span>
//             </button>
//           </div>

//           <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto">
//             {navItems.map((item, idx) => {
//               const isActive = location.pathname === item.path;
//               return (
//                 <button
//                   key={idx}
//                   onClick={() =>
//                     item.protected
//                       ? navigateToProtected(item.path)
//                       : navigate(item.path)
//                   }
//                   className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
//                     isActive
//                       ? "bg-red-50 text-[#dc2626]"
//                       : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
//                   }`}
//                 >
//                   <span
//                     className={isActive ? "text-[#dc2626]" : "text-slate-400"}
//                   >
//                     {item.icon}
//                   </span>
//                   <span>{item.label}</span>
//                 </button>
//               );
//             })}
//           </nav>

//           {user && (
//             <div className="p-4 border-t border-slate-100">
//               <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
//                 <div className="flex items-center gap-2.5 min-w-0">
//                   <div className="w-8 h-8 rounded-lg bg-[#dc2626] text-white flex items-center justify-center font-bold text-xs shrink-0">
//                     {user.name?.charAt(0).toUpperCase()}
//                   </div>
//                   <div className="truncate text-xs font-semibold text-slate-700">
//                     {user.name}
//                   </div>
//                 </div>
//                 <button
//                   onClick={handleLogout}
//                   title={t("logout")}
//                   className="p-1.5 text-slate-400 hover:text-[#dc2626] hover:bg-white rounded-lg transition-colors"
//                 >
//                   <LogOut size={16} />
//                 </button>
//               </div>
//             </div>
//           )}
//         </aside>
//       )}

//       <div className="flex-1 flex flex-col min-w-0 relative">
//         <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
//           {!isMainPage ? (
//             <button
//               onClick={() => navigate(-1)}
//               className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-colors"
//             >
//               <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
//                 <ArrowLeft size={17} className="rtl:rotate-180" />
//               </div>
//               <span>{t("back")}</span>
//             </button>
//           ) : (
//             <div></div>
//           )}

//           <div className="flex items-center gap-2.5 ms-auto shrink-0">
//             <button
//               type="button"
//               onClick={toggleLanguage}
//               title={t("switchLanguage")}
//               aria-label={t("switchLanguage")}
//               className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-300 hover:border-red-500 hover:bg-red-50 hover:text-[#dc2626] hover:shadow-md hover:shadow-red-500/10 active:scale-90"
//             >
//               <span className="text-sm font-black tracking-tight transition-all duration-300 group-hover:scale-110">
//                 {isAr ? "EN" : "ع"}
//               </span>

//               <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#dc2626] transition-transform duration-300 group-hover:scale-150" />
//             </button>

//             {user ? (
//               <div className="flex items-center gap-2">
//                 <div
//                   title={user.name}
//                   className="w-9 h-9 bg-red-50 border border-red-100 text-[#dc2626] rounded-xl flex items-center justify-center font-bold text-sm shadow-sm"
//                 >
//                   {user.name?.charAt(0).toUpperCase()}
//                 </div>
//                 <button
//                   onClick={handleLogout}
//                   title={t("logout")}
//                   aria-label={t("logout")}
//                   className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-slate-500 transition-all hover:bg-red-50 hover:text-[#dc2626] md:px-3"
//                 >
//                   <LogOut size={16} />
//                   <span className="hidden text-xs font-semibold md:inline">
//                     {t("logoutShort")}
//                   </span>
//                 </button>
//               </div>
//             ) : (
//               <button
//                 onClick={() => navigate("/login")}
//                 className="bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white px-4 py-2 rounded-xl font-bold text-xs md:text-sm flex items-center gap-1.5 shadow-sm shadow-red-500/20 transition-all"
//               >
//                 <LogIn size={16} />
//                 <span>{t("login")}</span>
//               </button>
//             )}
//           </div>
//         </header>

//         <main
//           className={`flex-1 ${
//             isChatPage
//               ? "h-[calc(100vh-68px)] overflow-hidden"
//               : "min-h-screen overflow-y-visible"
//           } relative`}
//         >
//           <div className={"mx-auto"}>{children}</div>
//         </main>

//         {!isAdmin && !isListingDetails && !isChatPage && (
//           <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 flex justify-around items-center h-16 z-40 px-3 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
//             <button
//               onClick={() => navigate("/listings")}
//               className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
//                 location.pathname === "/listings"
//                   ? "text-[#dc2626]"
//                   : "text-slate-400"
//               }`}
//             >
//               <Home size={20} />
//               <span className="text-[10px] font-medium mt-1">{t("home")}</span>
//             </button>

//             <button
//               onClick={() => navigateToProtected("/notifications")}
//               className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
//                 location.pathname === "/notifications"
//                   ? "text-[#dc2626]"
//                   : "text-slate-400"
//               }`}
//             >
//               <Bell size={20} />
//               <span className="text-[10px] font-medium mt-1">
//                 {t("notifications")}
//               </span>
//             </button>

//             <div className="flex-1 flex justify-center items-center">
//               <button
//                 onClick={() => navigateToProtected("/add-listing")}
//                 className="-mt-5 w-12 h-12 rounded-full bg-[#dc2626] text-white flex items-center justify-center shadow-lg shadow-red-500/40 ring-4 ring-white active:scale-95 transition-all"
//                 title={t("addListing")}
//               >
//                 <Plus size={24} strokeWidth={2.5} />
//               </button>
//             </div>

//             <button
//               onClick={() => navigateToProtected("/favorites")}
//               className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
//                 location.pathname === "/favorites"
//                   ? "text-[#dc2626]"
//                   : "text-slate-400"
//               }`}
//             >
//               <Heart size={20} />
//               <span className="text-[10px] font-medium mt-1">
//                 {t("favorites")}
//               </span>
//             </button>

//             <button
//               onClick={() => navigateToProtected("/messages")}
//               className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
//                 location.pathname === "/messages"
//                   ? "text-[#dc2626]"
//                   : "text-slate-400"
//               }`}
//             >
//               <MessageSquare size={20} />
//               <span className="text-[10px] font-medium mt-1">
//                 {t("messages")}
//               </span>
//             </button>
//           </nav>
//         )}
//       </div>
//       {isAuthModalOpen && (
//         <AuthRequiredModal onClose={() => setIsAuthModalOpen(false)} />
//       )}
//     </div>
//   );
// };

// export default Layout;

import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Plus,
  Bell,
  MessageSquare,
  Heart,
  ArrowLeft,
  LogOut,
  LogIn,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import AdminSidebar from "./AdminComponents/AdminSidebar";
import AuthRequiredModal from "./AuthRequiredModal";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, logout } = useAuth();
  const { direction, t, toggleLanguage, language } = useLanguage();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSidebarProfileOpen, setIsSidebarProfileOpen] = useState(false);
  const [isHeaderProfileOpen, setIsHeaderProfileOpen] = useState(false);

  const sidebarProfileRef = useRef(null);
  const headerProfileRef = useRef(null);

  const isAdmin = user?.role === "admin";
  const isMainPage = location.pathname === "/listings";
  const isListingDetails = location.pathname.startsWith("/listings/");
  const isChatPage = location.pathname.startsWith("/chat");
  const isAr = language === "ar";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarProfileRef.current &&
        !sidebarProfileRef.current.contains(event.target)
      ) {
        setIsSidebarProfileOpen(false);
      }
      if (
        headerProfileRef.current &&
        !headerProfileRef.current.contains(event.target)
      ) {
        setIsHeaderProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (location.pathname === "/login") {
    return (
      <div className="min-h-screen w-full" dir={direction}>
        {children}
        {isAuthModalOpen && (
          <AuthRequiredModal onClose={() => setIsAuthModalOpen(false)} />
        )}
      </div>
    );
  }

  if (loading) return null;

  const handleLogout = () => {
    setIsSidebarProfileOpen(false);
    setIsHeaderProfileOpen(false);
    logout();
    navigate("/login");
  };

  const navigateToProtected = (path) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    navigate(path);
  };

  const navItems = [
    { icon: <Home size={20} />, label: t("home"), path: "/listings" },

    {
      icon: <Heart size={20} />,
      label: t("favorites"),
      path: "/favorites",
      protected: true,
    },
    {
      icon: <MessageSquare size={20} />,
      label: t("messages"),
      path: "/messages",
      protected: true,
    },
    {
      icon: <UserRound size={20} />,
      label: isAr ? "البروفايل" : "Profile",
      path: "/profile",
      protected: true,
    },
  ];

  // المكون القابل لإعادة الاستخدام لتفاصيل البروفايل داخل الـ Popup
  const UserProfileCard = () => (
    <div className="w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 space-y-3">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
        <div className="h-10 w-10 shrink-0 select-none items-center justify-center overflow-hidden rounded-xl bg-[#dc2626] font-bold text-sm text-white flex">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-800 truncate">
            {user?.name}
          </p>
          <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-red-50 text-[#dc2626] rounded-md uppercase">
            {user?.role}
          </span>
        </div>
      </div>

      <div className="py-1 space-y-2 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Mail size={14} className="text-slate-400 shrink-0" />
          <span className="truncate">{user?.email}</span>
        </div>
        {user?.phone && (
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-slate-400 shrink-0" />
            <span>{user?.phone}</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100">
        <button
          onClick={() => {
            setIsSidebarProfileOpen(false);
            setIsHeaderProfileOpen(false);
            navigate("/profile");
          }}
          className="mb-1 w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <UserRound size={15} />
          <span>{isAr ? "البروفايل" : "Profile"}</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={15} />
          <span>{t("logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex bg-white font-sans text-slate-900 antialiased"
      dir={direction}
    >
      {isAdmin && <AdminSidebar />}

      {!isAdmin && (
        <aside className="hidden md:flex w-64 bg-white border-e border-slate-100 flex-col sticky top-0 h-screen z-20 select-none">
          {/* الشعار للديسكتوب */}
          <div
            className=" flex items-center justify-center px-6 border-b border-slate-100 cursor-pointer"
            onClick={() => navigate("/listings")}
          >
            <img
              src="/logo.png"
              alt={t("logoAlt") || "Logo"}
              className="h-[120px] w-auto max-w-full object-contain transition-transform hover:scale-105"
            />
          </div>

          <div className="p-4 pb-2">
            <button
              onClick={() => navigateToProtected("/add-listing")}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-bold text-sm shadow-sm shadow-red-500/25 transition-all duration-150"
            >
              <Plus size={19} strokeWidth={2.5} />
              <span>{t("addListing")}</span>
            </button>
          </div>

          <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto">
            {navItems.map((item, idx) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={idx}
                  onClick={() =>
                    item.protected
                      ? navigateToProtected(item.path)
                      : navigate(item.path)
                  }
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? "bg-red-50 text-[#dc2626]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={isActive ? "text-[#dc2626]" : "text-slate-400"}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* البروفايل في السايد بار (للدسktop) */}
          {user && (
            <div
              className="p-4 border-t border-slate-100 relative"
              ref={sidebarProfileRef}
            >
              <div
                onClick={() => setIsSidebarProfileOpen(!isSidebarProfileOpen)}
                className="flex items-center gap-2.5 min-w-0 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 cursor-pointer transition-colors"
              >
                <div className="h-8 w-8 shrink-0 select-none items-center justify-center overflow-hidden rounded-lg bg-[#dc2626] font-bold text-xs text-white flex">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="truncate text-xs font-semibold text-slate-700 flex-1">
                  {user.name}
                </div>
              </div>

              {isSidebarProfileOpen && (
                <div className="absolute bottom-full left-4 right-4 mb-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <UserProfileCard />
                </div>
              )}
            </div>
          )}
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!isMainPage ? (
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                  <ArrowLeft size={17} className="rtl:rotate-180" />
                </div>
                <span className="hidden sm:inline">{t("back")}</span>
              </button>
            ) : null}

            {/* اللوجو الخاص بجهة الهاتف (يظهر فقط في الموبايل md:hidden) */}
            <div
              className="md:hidden flex items-center cursor-pointer"
              onClick={() => navigate("/listings")}
            >
              <img
                src="/logo.png"
                alt={t("logoAlt") || "Logo"}
                className="h-20 w-auto max-w-[170px] object-contain"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 ms-auto shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              title={t("switchLanguage")}
              aria-label={t("switchLanguage")}
              className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-300 hover:border-red-500 hover:bg-red-50 hover:text-[#dc2626] hover:shadow-md hover:shadow-red-500/10 active:scale-90"
            >
              <span className="text-sm font-black tracking-tight transition-all duration-300 group-hover:scale-110">
                {isAr ? "EN" : "ع"}
              </span>

              <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#dc2626] transition-transform duration-300 group-hover:scale-150" />
            </button>

            {/* البروفايل في الهيدر (الموبايل والـ Header) */}
            {user ? (
              <div className="relative" ref={headerProfileRef}>
                <div
                  onClick={() => setIsHeaderProfileOpen(!isHeaderProfileOpen)}
                  title={user.name}
                  className="h-9 w-9 select-none cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-red-100 bg-red-50 text-sm font-bold text-[#dc2626] shadow-sm transition-colors hover:bg-red-100 flex"
                >
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                {isHeaderProfileOpen && (
                  <div className="absolute ltr:right-0 rtl:left-0 mt-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <UserProfileCard />
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white px-4 py-2 rounded-xl font-bold text-xs md:text-sm flex items-center gap-1.5 shadow-sm shadow-red-500/20 transition-all"
              >
                <LogIn size={16} />
                <span>{t("login")}</span>
              </button>
            )}
          </div>
        </header>

        <main
          className={`flex-1 ${
            isChatPage
              ? "h-[calc(100vh-68px)] overflow-hidden"
              : "min-h-screen overflow-y-visible"
          } relative`}
        >
          <div className={"mx-auto"}>{children}</div>
        </main>

        {!isAdmin && !isListingDetails && !isChatPage && (
          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 flex justify-around items-center h-16 z-40 px-3 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
            <button
              onClick={() => navigate("/listings")}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                location.pathname === "/listings"
                  ? "text-[#dc2626]"
                  : "text-slate-400"
              }`}
            >
              <Home size={20} />
              <span className="text-[10px] font-medium mt-1">{t("home")}</span>
            </button>

            {/* 
            <button
              onClick={() => navigateToProtected("/notifications")}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                location.pathname === "/notifications"
                  ? "text-[#dc2626]"
                  : "text-slate-400"
              }`}
            >
              <Bell size={20} />
              <span className="text-[10px] font-medium mt-1">
                {t("notifications")}
              </span>
            </button> */}

            <button
              onClick={() => navigateToProtected("/favorites")}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                location.pathname === "/favorites"
                  ? "text-[#dc2626]"
                  : "text-slate-400"
              }`}
            >
              <Heart size={20} />
              <span className="text-[10px] font-medium mt-1">
                {t("favorites")}
              </span>
            </button>
            <div className="flex-1 flex justify-center items-center">
              <button
                onClick={() => navigateToProtected("/add-listing")}
                className="-mt-5 w-12 h-12 rounded-full bg-[#dc2626] text-white flex items-center justify-center shadow-lg shadow-red-500/40 ring-4 ring-white active:scale-95 transition-all"
                title={t("addListing")}
              >
                <Plus size={24} strokeWidth={2.5} />
              </button>
            </div>
            <button
              onClick={() => navigateToProtected("/messages")}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                location.pathname === "/messages"
                  ? "text-[#dc2626]"
                  : "text-slate-400"
              }`}
            >
              <MessageSquare size={20} />
              <span className="text-[10px] font-medium mt-1">
                {t("messages")}
              </span>
            </button>

            <button
              onClick={() => navigateToProtected("/profile")}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                location.pathname === "/profile"
                  ? "text-[#dc2626]"
                  : "text-slate-400"
              }`}
            >
              <UserRound size={20} />
              <span className="text-[10px] font-medium mt-1">
                {isAr ? "حسابي" : "Profile"}
              </span>
            </button>
          </nav>
        )}
      </div>
      {isAuthModalOpen && (
        <AuthRequiredModal onClose={() => setIsAuthModalOpen(false)} />
      )}
    </div>
  );
};

export default Layout;
