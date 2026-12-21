import React from "react";
import { Layers, Loader2 } from "lucide-react";
import ListingCard from "./ListingCard";

const ListingsSection = ({
  listings,
  listingsLoading,
  isArabic,
  actionLoading,
  onEdit,
  onDelete,
  onClose,
  onPay,
}) => (
  <section className="mt-10">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-black text-slate-900 md:text-xl">
        {isArabic ? "إعلاناتي المعروضة" : "My Active Listings"}
      </h2>
      <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-bold text-slate-700">
        {listings.length}
      </span>
    </div>

    {listingsLoading ? (
      <div className="flex justify-center py-12">
        <Loader2 className="animate-spin text-[#dc2626]" size={28} />
      </div>
    ) : listings.length === 0 ? (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-12 text-center">
        <Layers size={36} className="mx-auto mb-2 text-slate-300" />
        <p className="text-sm font-bold text-slate-600">
          {isArabic
            ? "لا توجد لديك إعلانات منشورة حالياً"
            : "You haven't posted any listings yet"}
        </p>
      </div>
    ) : (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((item) => (
          <ListingCard
            key={item._id}
            listing={item}
            isArabic={isArabic}
            onEdit={onEdit}
            onDelete={onDelete}
            onClose={onClose}
            onPay={onPay}
            actionLoading={actionLoading}
          />
        ))}
      </div>
    )}
  </section>
);

export default ListingsSection;
