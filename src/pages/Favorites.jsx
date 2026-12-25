import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import {
  Heart,
  MapPin,
  Phone,
  Trash2,
  ChevronLeft,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { getCategoryName } from "../utils/category";
import { getListingLocationLabel } from "../constants/saudiCities";
import { resolveImageUrl } from "../utils/imageUrl";
import { getApiErrorMessage } from "../utils/apiError";
import { getListingSellerPhone } from "../utils/sellerPhone";
import SellerVerificationBadge from "../components/ListingComponents/SellerVerificationBadge";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { direction, language, t } = useLanguage();
  const userId = user?._id || user?.id || null;

  useEffect(() => {
    let active = true;
    const loadFavorites = async () => {
      await Promise.resolve();
      if (!active) return;
      setFavorites([]);
      setError("");
      setLoading(true);
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/users/favorites");
        if (active) setFavorites(res.data.data || []);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, t, "favoritesLoadError"));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFavorites();
    return () => {
      active = false;
    };
  }, [t, userId]);

  const removeFavorite = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await api.post(`users/favorites/${id}`);
      if (res.data.success) {
        const updatedFavorites = favorites.filter((item) => item._id !== id);
        setFavorites(updatedFavorites);

        if (user) {
          setUser({
            ...user,
            favorites: updatedFavorites.map((item) => item._id),
          });
        }
      }
    } catch (err) {
      console.error(getApiErrorMessage(err, t, "favoriteUpdateError"));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        {/* تغيير لون لودر التحميل للأحمر */}
        <Loader2 className="w-10 h-10 text-[#dc2626] animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">
          {t("loadingFavorites")}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20" dir={direction}>
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">
            {t("favorites")}
          </h1>
          <p className="text-gray-500 flex items-center gap-2">
            <Heart size={18} className="text-[#dc2626] fill-[#dc2626]" />
            {t("savedListings")(favorites.length)}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-200">
            <div className="bg-gray-50 p-6 rounded-full mb-4">
              <ShoppingBag size={48} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              {t("emptyFavorites")}
            </h3>
            <p className="text-gray-500 mt-2 mb-6">{t("emptyFavoritesHint")}</p>
            <button
              onClick={() => navigate("/")}
              className="bg-[#dc2626] text-white px-8 py-3 rounded-2xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
            >
              {t("browseListings")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {favorites.map((listing) => {
              const sellerPhone = getListingSellerPhone(listing);
              return (
              <div
                key={listing._id}
                onClick={() => navigate(`/listing/${listing._id}`)}
                className="group bg-white rounded-3xl p-3 border border-gray-100 hover:border-red-200 hover:shadow-xl hover:shadow-red-500/5 transition-all duration-300 cursor-pointer relative"
              >
                <div className="flex gap-4">
                  {/* Image Container */}
                  <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100 md:h-32 md:w-32">
                    <img
                      src={resolveImageUrl(listing.images?.[0])}
                      alt={listing.title}
                      className="h-full w-full rounded-2xl object-contain object-center"
                    />
                    <div className="absolute top-2 right-2 md:hidden">
                      {/* تـاغ السعر للموبايل - أحمر */}
                      <span className="bg-[#dc2626] text-white text-[10px] px-2 py-1 rounded-lg font-bold">
                        {listing.price?.toLocaleString()} {t("currency")}
                      </span>
                    </div>
                  </div>

                  {/* Details Container */}
                  <div className="flex flex-col justify-between flex-1 py-1">
                    <div>
                      <div className="flex justify-between items-start">
                        {/* اسم القسم - أحمر */}
                        <span className="text-[#dc2626] text-[11px] font-black uppercase tracking-wider">
                          {getCategoryName(listing.category, language) ||
                            t("generalCategory")}
                        </span>
                        <button
                          onClick={(e) => removeFavorite(e, listing._id)}
                          className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      {/* العنوان عند التحويم يصبح أحمر */}
                      <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1 group-hover:text-[#dc2626] transition-colors">
                        {listing.title}
                      </h3>
                      <div className="flex items-center gap-1 text-gray-400 mt-1">
                        <MapPin size={14} />
                        <span className="text-xs">
                          {getListingLocationLabel(listing, language)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[11px] font-semibold text-gray-500">
                          {listing.userId?.name || t("user")}
                        </span>
                        <SellerVerificationBadge listing={listing} />
                        {sellerPhone && (
                          <a
                            href={`tel:${sellerPhone}`}
                            onClick={(event) => event.stopPropagation()}
                            title={`${t("callSeller")}: ${sellerPhone}`}
                            aria-label={`${t("callSeller")}: ${sellerPhone}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-bold text-[#dc2626] transition-colors hover:bg-red-100"
                          >
                            <Phone size={11} aria-hidden="true" />
                            <span dir="ltr" className="tabular-nums">
                              {sellerPhone}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="hidden md:flex justify-between items-center mt-2">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-black text-gray-900">
                          {listing.price?.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">
                          {t("currency")}
                        </span>
                      </div>
                      {/* أيقونة السهم الجانبية تتحول للأحمر عند التحويم */}
                      <div className="bg-gray-50 p-2 rounded-xl group-hover:bg-red-50 group-hover:text-[#dc2626] transition-colors">
                        <ChevronLeft size={18} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile Price Tag (Optional Bottom style) */}
                <div className="md:hidden flex justify-between items-center mt-3 pt-3 border-t border-gray-50">
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900">
                      {listing.price?.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-gray-400 font-bold">
                      {t("currency")}
                    </span>
                  </div>
                  <span className="text-[#dc2626] text-xs font-bold flex items-center">
                    {t("viewDetails")} <ChevronLeft size={14} />
                  </span>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
