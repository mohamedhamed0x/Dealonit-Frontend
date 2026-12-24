import React, { useState } from "react";
import { Camera, Loader2, LocateFixed, Save, X } from "lucide-react";
import { getCategoryName } from "../../utils/category";
import { useLanguage } from "../../context/LanguageContext";
import {
  formatCoordinates,
  geolocationErrorMessageKey,
  normalizeCoordinates,
} from "../../utils/locationDetails";
import {
  ANIMAL_TYPES,
  getAnimalTypeLabel,
  isPetCategory,
} from "../../constants/petAttributes";
import {
  getConditionLabelKey,
  getConditionOptionsForCategory,
  getConditionValueForCategory,
  getInitialConditionForCategory,
} from "../../constants/listingConditions";
import {
  SAUDI_CITIES,
  getSaudiCityName,
} from "../../constants/saudiCities";
import {
  LISTING_IMAGE_ACCEPT,
  validateListingImageSelection,
} from "../../utils/listingImages";
import { getProductPriceErrorKey } from "../../utils/pricing";

const ListingEditModal = ({
  listing,
  categories,
  isArabic,
  loading,
  error = "",
  onClose,
  onSave,
}) => {
  const { t } = useLanguage();
  const initialIsPet = isPetCategory(
    categories.find(
      (c) =>
        String(c._id) ===
        String(listing?.category?._id || listing?.category || ""),
    ) || listing?.category,
  );
  const [form, setForm] = useState({
    title: listing?.title || "",
    description: listing?.description || "",
    price: listing?.price || "",
    condition: getInitialConditionForCategory(
      listing?.condition || (initialIsPet ? "" : "used"),
      initialIsPet,
    ),
    animalType: listing?.animalType || "",
    location: listing?.location || "",
    city: listing?.city || "",
    detailedAddress: listing?.detailedAddress || "",
    coordinates: normalizeCoordinates(listing?.coordinates),
    category: listing?.category?._id || listing?.category || "",
  });
  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState("");
  const [priceError, setPriceError] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const selectedCategory = categories.find(
    (c) => String(c._id) === String(form.category),
  );
  const isPetSelected = isPetCategory(selectedCategory || listing?.category);
  const language = isArabic ? "ar" : "en";

  const handleChange = (e) => {
    if (e.target.name === "price") {
      setPriceError("");
    }
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    const nextCategory = categories.find((c) => String(c._id) === value);
    const nextIsPet = isPetCategory(nextCategory);
    setForm((prev) => {
      if (nextIsPet && !isPetSelected) {
        return {
          ...prev,
          category: value,
          condition: getInitialConditionForCategory(prev.condition, true),
          animalType: "",
        };
      }
      if (!nextIsPet && isPetSelected) {
        return {
          ...prev,
          category: value,
          animalType: "",
          condition: getInitialConditionForCategory(prev.condition, false),
        };
      }
      return { ...prev, category: value };
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage(t("locationNotSupported"));
      return;
    }
    setLocating(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        }));
        setLocating(false);
        setLocationMessage(t("locationSelected"));
      },
      (error) => {
        setLocating(false);
        setLocationMessage(t(geolocationErrorMessageKey(error)));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const handleImagesChange = (event) => {
    const selected = Array.from(event.target.files || []);
    const check = validateListingImageSelection(selected);
    if (!check.valid) {
      setImages([]);
      setImageError(t(check.key));
      setImageInputKey((key) => key + 1);
      event.target.value = "";
      return;
    }
    setImageError("");
    setImages(selected);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const priceErrorKey = getProductPriceErrorKey(form.price);
    if (priceErrorKey) {
      setPriceError(t(priceErrorKey));
      return;
    }
    setPriceError("");
    const imageCheck = validateListingImageSelection(images);
    if (!imageCheck.valid) {
      setImageError(t(imageCheck.key));
      return;
    }
    const payload = { ...form };
    payload.condition = getConditionValueForCategory(
      form.condition,
      isPetSelected,
    );
    if (!isPetSelected) {
      payload.animalType = "";
    }
    payload.detailedAddress = form.detailedAddress || "";
    payload.lat = form.coordinates ? String(form.coordinates.lat) : "";
    payload.lng = form.coordinates ? String(form.coordinates.lng) : "";
    delete payload.coordinates;
    onSave(listing._id, payload, images);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b pb-4">
          <h2 className="text-lg font-black text-slate-900">
            {isArabic ? "تعديل الإعلان" : "Edit Listing"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3.5 sm:grid-cols-2">
          <input
            required
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder={isArabic ? "عنوان الإعلان" : "Listing title"}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          />

          <div className="space-y-1">
            <input
              required
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              aria-invalid={priceError ? "true" : undefined}
              aria-describedby={priceError ? "edit-listing-price-error" : undefined}
              placeholder={isArabic ? "السعر" : "Price"}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
            />
            {priceError && (
              <p
                id="edit-listing-price-error"
                role="alert"
                className="text-xs font-bold text-red-600"
              >
                {priceError}
              </p>
            )}
          </div>

          <select
            required
            name="category"
            value={form.category}
            onChange={handleCategoryChange}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          >
            <option value="">
              {isArabic ? "اختر التصنيف" : "Select Category"}
            </option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {getCategoryName(c, language)}
              </option>
            ))}
          </select>

          {isPetSelected && (
            <select
              required
              name="animalType"
              value={form.animalType}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
            >
              <option value="">
                {isArabic ? "اختر نوع الحيوان" : "Select animal type"}
              </option>
              {ANIMAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {getAnimalTypeLabel(type, language)}
                </option>
              ))}
            </select>
          )}

          <select
            required={!isPetSelected}
            name="condition"
            value={form.condition}
            onChange={handleChange}
            aria-label={t(isPetSelected ? "petCondition" : "condition")}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          >
            {isPetSelected && (
              <option value="">{t("chooseCondition")}</option>
            )}
            {getConditionOptionsForCategory(isPetSelected).map((condition) => (
              <option key={condition} value={condition}>
                {t(getConditionLabelKey(condition))}
              </option>
            ))}
          </select>

          <select
            required
            name="city"
            value={form.city}
            onChange={handleChange}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          >
            <option value="">
              {isArabic ? "اختر المدينة" : "Select city"}
            </option>
            {SAUDI_CITIES.map((city) => (
              <option key={city.code} value={city.code}>
                {getSaudiCityName(city.code, language)}
              </option>
            ))}
          </select>

          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder={isArabic ? "الموقع (اختياري)" : "Location (optional)"}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          />

          <input
            name="detailedAddress"
            value={form.detailedAddress}
            onChange={handleChange}
            maxLength={300}
            placeholder={t("detailedAddress")}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
          />

          <div className="space-y-1.5 sm:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 hover:border-red-400 hover:text-red-600 disabled:opacity-60"
              >
                <LocateFixed size={15} />
                {locating
                  ? t("locating")
                  : t("useCurrentLocation")}
              </button>
              {form.coordinates && (
                <>
                  <span className="text-xs font-semibold text-emerald-700">
                    {t("coordinates")}:{" "}
                    {formatCoordinates(form.coordinates)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, coordinates: null }));
                      setLocationMessage("");
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-red-600"
                  >
                    {t("removeLocation")}
                  </button>
                </>
              )}
            </div>
            {locationMessage && (
              <p role="status" className="text-xs font-semibold text-slate-500">
                {locationMessage}
              </p>
            )}
          </div>

          <textarea
            required
            rows={3}
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder={isArabic ? "الوصف التفصيلي" : "Description"}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 sm:col-span-2"
          />

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-500 hover:border-red-400 sm:col-span-2">
            <Camera size={18} />
            <span>
              {images.length > 0
                ? isArabic
                  ? `تم اختيار ${images.length} صور`
                  : `${images.length} images selected`
                : isArabic
                  ? "تحديث / إضافة صور جديدة"
                  : "Upload new images"}
            </span>
            <input
              key={imageInputKey}
              type="file"
              multiple
              accept={LISTING_IMAGE_ACCEPT}
              disabled={loading}
              aria-describedby="edit-listing-images-hint"
              aria-invalid={imageError ? "true" : undefined}
              onChange={handleImagesChange}
              className="hidden"
            />
          </label>
          <div className="space-y-1 sm:col-span-2">
            <p
              id="edit-listing-images-hint"
              className="text-[11px] font-semibold text-slate-400"
            >
              {t("listingImagesHint")}
            </p>
            {imageError && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
              >
                {imageError}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-2 sm:col-span-2">
            <button
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#dc2626] py-2.5 text-sm font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {isArabic ? "حفظ التعديلات" : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              {isArabic ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ListingEditModal;
