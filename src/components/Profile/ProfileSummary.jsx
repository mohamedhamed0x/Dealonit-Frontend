import React from "react";
import { Mail, Phone, Sparkles, UserRound } from "lucide-react";

const ProfileSummary = ({
  user,
  listings,
  isArabic,
  isEditingProfile,
  profileData,
  setProfileData,
  handleProfileSave,
  isSavingProfile,
  setIsEditingProfile,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-red-50 text-xl font-black text-[#dc2626] select-none">
          {user.name?.charAt(0).toUpperCase() || <UserRound />}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-black text-slate-900">{user.name}</h2>
          <p className="text-xs font-semibold text-slate-400">
            {user.role === "admin"
              ? isArabic
                ? "مسؤول"
                : "Admin"
              : isArabic
                ? "مستخدم مسجل"
                : "Member"}
          </p>
        </div>
      </div>

      {isEditingProfile ? (
        <form
          onSubmit={handleProfileSave}
          className="mt-6 grid gap-4 border-t pt-5 md:grid-cols-3"
        >
          <input
            required
            type="text"
            name="name"
            value={profileData.name}
            onChange={(e) =>
              setProfileData({ ...profileData, name: e.target.value })
            }
            placeholder={isArabic ? "الاسم" : "Name"}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          />
          <input
            required
            type="email"
            name="email"
            value={profileData.email}
            onChange={(e) =>
              setProfileData({ ...profileData, email: e.target.value })
            }
            placeholder={isArabic ? "البريد الإلكتروني" : "Email"}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          />
          <div className="space-y-1">
            <input
              type="tel"
              name="phone"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={10}
              pattern="05[0-9]{8}"
              aria-label={isArabic ? "رقم الهاتف" : "Phone number"}
              value={profileData.phone}
              onChange={(e) =>
                setProfileData({ ...profileData, phone: e.target.value })
              }
              placeholder="05xxxxxxxx"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
            />
            <p className="px-1 text-[10px] font-semibold text-slate-400">
              {isArabic
                ? "رقم جوال سعودي يبدأ بـ 05 ويتكون من 10 أرقام (اختياري)"
                : "Saudi mobile number starting with 05 (10 digits, optional)"}
            </p>
          </div>
          <div className="flex gap-2 md:col-span-3">
            <button
              disabled={isSavingProfile}
              className="flex items-center gap-2 rounded-xl bg-[#dc2626] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#b91c1c] disabled:opacity-60"
            >
              {isSavingProfile ? "..." : "✓"}
              {isArabic ? "حفظ البيانات" : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              {isArabic ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="flex items-center gap-2 text-slate-400">
              <Mail size={15} className="text-[#dc2626]" />
              <span className="text-xs">{isArabic ? "البريد" : "Email"}</span>
            </div>
            <p className="mt-1 truncate text-xs font-bold text-slate-800">
              {user.email}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="flex items-center gap-2 text-slate-400">
              <Phone size={15} className="text-[#dc2626]" />
              <span className="text-xs">{isArabic ? "الهاتف" : "Phone"}</span>
            </div>
            <p
              dir={user.phone ? "ltr" : undefined}
              className={`mt-1 truncate text-xs font-bold text-slate-800 ${
                user.phone ? "text-start tabular-nums" : ""
              }`}
            >
              {user.phone || (isArabic ? "غير مضاف" : "Not specified")}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="flex items-center gap-2 text-slate-400">
              <Sparkles size={15} className="text-[#dc2626]" />
              <span className="text-xs">
                {isArabic ? "عدد الإعلانات" : "Total Listings"}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold text-slate-800">
              {listings.length} {isArabic ? "إعلان" : "Listings"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSummary;
