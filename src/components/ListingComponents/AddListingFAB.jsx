import React from "react";
import { Plus } from "lucide-react";

const AddListingFAB = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 left-8 flex items-center gap-2 bg-[#0078d4] text-white px-6 py-3 rounded-full shadow-xl shadow-blue-500/30 hover:bg-[#005a9e] transition-all active:scale-95 z-50 group"
    >
      <Plus size={20} className="group-hover:rotate-90 transition-transform" />
      <span className="font-bold text-sm hidden md:block">أضف إعلانك</span>
    </button>
  );
};

export default AddListingFAB;
