import React from "react";
import { Search, Plus } from "lucide-react";

const SearchHeader = ({ search, setSearch, onAddClick }) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Search Row */}
 

      {/* Add Listing Button */}
      <div className="flex justify-start">
        <button
          onClick={onAddClick}
          className="  bg-[#ffcc66] hover:bg-[#ffbb33] text-[#333] font-bold py-2 px-6 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={20} />
          <span className="">إضافة عرض</span>
        </button>
      </div>
    </div>
  );
};

export default SearchHeader;
