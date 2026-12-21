import React from "react";
import { Pencil } from "lucide-react";

const ProfileHeader = ({ isArabic, isEditingProfile, onEditStart }) => (
  <div className="mb-6 flex items-center justify-between">
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-[#dc2626]">
        {isArabic ? "حسابي الشخصي" : "My Account"}
      </p>
      <h1 className="text-2xl font-black text-slate-900 md:text-3xl">
        {isArabic ? "الملف الشخصي والإعلانات" : "Profile & Listings"}
      </h1>
    </div>

    {!isEditingProfile && (
      <button
        type="button"
        onClick={onEditStart}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
      >
        <Pencil size={14} />
        {isArabic ? "تعديل الملف" : "Edit Profile"}
      </button>
    )}
  </div>
);

export default ProfileHeader;
