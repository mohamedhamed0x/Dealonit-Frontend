import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/axios";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  LocateFixed,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { getCategoryName } from "../utils/category";
import { getApiErrorMessage } from "../utils/apiError";
import CongratulationsModal from "../components/CongratulationsModal";
import {
  claimCelebrationOnce,
  getListingPublishedCelebration,
} from "../utils/successCelebrations";
import {
  POST_SALE_COMMISSION_RATE_PERCENT,
  PRICING_MODELS,
  buildPrepaidPricing,
  formatMinorToSar,
  getProductPriceErrorKey,
  isValidPricingModel,
} from "../utils/pricing";
import {
  isPricingOptionSelected,
  isPricingSelectionKey,
} from "../utils/pricingSelection";
import {
  LISTING_IMAGE_ACCEPT,
  validateListingImageSelection,
} from "../utils/listingImages";
import {
  formatCoordinates,
  geolocationErrorMessageKey,
} from "../utils/locationDetails";
import {
  ANIMAL_TYPES,
  ANIMAL_TYPE_LABEL_KEYS,
  isPetCategory,
} from "../constants/petAttributes";
import {
  getConditionLabelKey,
  getConditionOptionsForCategory,
  getConditionValueForCategory,
  getInitialConditionForCategory,
} from "../constants/listingConditions";
import {
  SAUDI_CITIES,
  getSaudiCityName,
} from "../constants/saudiCities";

const AddListing = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    price: "",
    category: "",
    city: "",
    detailedAddress: "",
    coordinates: null,
    condition: "used",
    animalType: "",
    listingType: "sale",
    description: "",
  });

  const [pricingModel, setPricingModel] = useState("");
  const [amanahAcknowledged, setAmanahAcknowledged] = useState(false);
  const [priceError, setPriceError] = useState("");
  const [pricingError, setPricingError] = useState("");
  const [amanahError, setAmanahError] = useState("");
  const prepaidPricing = buildPrepaidPricing();

  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [celebration, setCelebration] = useState(null);
  const shownCelebrationsRef = useRef(new Set());
  const closeCelebration = useCallback(() => setCelebration(null), []);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const { direction, language, t } = useLanguage();
  const selectedCategory = categories.find(
    (cat) => String(cat._id) === String(form.category),
  );
  const isPetSelected = isPetCategory(selectedCategory);

  const handleSelectPricing = (model) => {
    if (
      model === PRICING_MODELS.POST_SALE_COMMISSION &&
      !amanahAcknowledged
    ) {
      setAmanahError(t("pricingPostSaleAckRequired"));
      return;
    }
    setPricingModel(model);
    setPricingError("");
    if (model === PRICING_MODELS.PREPAID) setAmanahError("");
  };

  const handleAmanahChange = (checked) => {
    setAmanahAcknowledged(checked);
    setAmanahError("");
    if (!checked && pricingModel === PRICING_MODELS.POST_SALE_COMMISSION) {
      setPricingModel("");
      setPricingError(t("pricingPostSaleAckRequired"));
    }
  };

  const resetPricingState = () => {
    setPricingModel("");
    setAmanahAcknowledged(false);
    setPricingError("");
    setAmanahError("");
  };

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.data))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    if (e.target.name === "price") {
      setPriceError("");
    }
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    const nextCategory = categories.find((cat) => String(cat._id) === value);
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

  const removeCoordinates = () => {
    setForm((prev) => ({ ...prev, coordinates: null }));
    setLocationMessage("");
  };

  const handleImagesChange = (event) => {
    const selected = Array.from(event.target.files || []);
    setSubmitError("");
    setSuccessMessage("");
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    const priceErrorKey = getProductPriceErrorKey(form.price);
    if (priceErrorKey) {
      setPriceError(t(priceErrorKey));
      return;
    }
    setPriceError("");

    if (!acceptedPolicies) {
      setConsentError(true);
      return;
    }

    if (!isValidPricingModel(pricingModel)) {
      setPricingError(t("pricingModelRequired"));
      return;
    }
    if (
      pricingModel === PRICING_MODELS.POST_SALE_COMMISSION &&
      !amanahAcknowledged
    ) {
      setAmanahError(t("pricingPostSaleAckRequired"));
      return;
    }

    const conditionValue = getConditionValueForCategory(
      form.condition,
      isPetSelected,
    );
    if (!conditionValue) {
      setSubmitError(t("conditionRequired"));
      return;
    }

    const imageCheck = validateListingImageSelection(images);
    if (!imageCheck.valid) {
      setImageError(t(imageCheck.key));
      return;
    }

    setSubmitError("");
    setSuccessMessage("");
    setCelebration(null);
    setLoading(true);

    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("price", form.price);
      data.append("category", form.category);
      data.append("city", form.city);
      if (form.detailedAddress.trim()) {
        data.append("detailedAddress", form.detailedAddress.trim());
      }
      if (form.coordinates) {
        data.append("lat", String(form.coordinates.lat));
        data.append("lng", String(form.coordinates.lng));
      }
      if (isPetSelected) {
        data.append("animalType", form.animalType);
      }
      data.append("condition", conditionValue);
      data.append("listingType", form.listingType);
      data.append("description", form.description);
      data.append("pricingModel", pricingModel);
      if (pricingModel === PRICING_MODELS.POST_SALE_COMMISSION) {
        data.append("amanahAcknowledged", amanahAcknowledged ? "true" : "false");
      }

      images.forEach((img) => {
        data.append("images", img);
      });

      const res = await api.post("/listings", data, {
        params: { lang: language },
      });
      const created = res.data?.data || null;
      const isPrepaid = created?.pricingModel === PRICING_MODELS.PREPAID;
      const listingId = created?._id || created?.id || "";

      if (isPrepaid && listingId) {
        let payment = null;
        let paymentError = "";
        try {
          const paymentRes = await api.post(
            `/listings/${listingId}/prepaid-payment`,
            {},
            { params: { lang: language } },
          );
          payment = paymentRes.data?.data?.payment || null;
        } catch (paymentInitError) {
          paymentError = getApiErrorMessage(
            paymentInitError,
            t,
            "paymentCreateError",
          );
        }
        // The listing stays unpublished until the backend verifies payment.
        navigate(`/payment/${listingId}`, {
          replace: true,
          state: {
            listingTitle: created?.title || form.title,
            pricingModel: PRICING_MODELS.PREPAID,
            payment,
            paymentError,
          },
        });
        return;
      }

      setSuccessMessage(t("listingAdded"));
      const celebrationEvent = getListingPublishedCelebration(res);
      if (
        celebrationEvent &&
        claimCelebrationOnce(shownCelebrationsRef.current, celebrationEvent)
      ) {
        setCelebration({
          ...celebrationEvent,
          listingTitle:
            created?.title || celebrationEvent.listingTitle || form.title,
        });
      }

      // reset
      setForm({
        title: "",
        price: "",
        category: "",
        city: "",
        detailedAddress: "",
        coordinates: null,
        condition: "used",
        animalType: "",
        listingType: "sale",
        description: "",
      });
      resetPricingState();
      setImages([]);
      setImageError("");
      setImageInputKey((key) => key + 1);
      setAcceptedPolicies(false);
      setConsentError(false);
      setLocationMessage("");
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, t, "listingAddError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f4f7f6] flex items-center justify-center p-4"
      dir={direction}
    >
      <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 md:p-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">
            {t("addListingTitle")}
          </h1>
          <p className="text-gray-500 text-sm">{t("addListingSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("listingTitle")}
            </label>
            <input
              name="title"
              placeholder={t("listingTitlePlaceholder")}
              value={form.title}
              onChange={handleChange}
              className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Price */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 mr-2">
                {t("price")}
              </label>
              <input
                name="price"
                type="number"
                placeholder="0.00"
                value={form.price}
                onChange={handleChange}
                aria-invalid={priceError ? "true" : undefined}
                aria-describedby={priceError ? "listing-price-error" : undefined}
                className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium"
                required
              />
              {priceError && (
                <p
                  id="listing-price-error"
                  role="alert"
                  className="px-2 text-xs font-bold text-red-600"
                >
                  {priceError}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 mr-2">
                {t("category")}
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleCategoryChange}
                className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium appearance-none"
                required
              >
                <option value="">{t("chooseCategory")}</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {getCategoryName(cat, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mandatory Saudi city */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("city")}
            </label>
            <select
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium appearance-none"
              required
            >
              <option value="">{t("chooseCity")}</option>
              {SAUDI_CITIES.map((city) => (
                <option key={city.code} value={city.code}>
                  {getSaudiCityName(city.code, language)}
                </option>
              ))}
            </select>
          </div>

          {/* Optional detailed address */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("detailedAddress")}
            </label>
            <input
              name="detailedAddress"
              value={form.detailedAddress}
              onChange={handleChange}
              maxLength={300}
              placeholder={t("detailedAddressPlaceholder")}
              className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium"
            />
          </div>

          {/* Optional browser geolocation */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-600 transition hover:border-[#dc2626] hover:text-[#dc2626] disabled:opacity-60"
            >
              <LocateFixed size={16} />
              {locating ? t("locating") : t("useCurrentLocation")}
            </button>
            {form.coordinates && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700">
                <span>
                  {t("coordinates")}: {formatCoordinates(form.coordinates)}
                </span>
                <button
                  type="button"
                  onClick={removeCoordinates}
                  className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-500 hover:text-red-600"
                >
                  <X size={12} />
                  {t("removeLocation")}
                </button>
              </div>
            )}
            {locationMessage && (
              <p
                role="status"
                className="text-xs font-semibold text-gray-500"
              >
                {locationMessage}
              </p>
            )}
          </div>

          {/* Listing type */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("listingType")}
            </label>
            <div className="flex gap-4">
              {["sale", "rent"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm({ ...form, listingType: type })}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                    form.listingType === type
                      ? "bg-[#dc2626] text-white shadow-lg shadow-red-100"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {type === "sale" ? t("listingSale") : t("listingRent")}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing model: mandatory explicit selection, no silent default */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("pricingModelLabel")}
            </label>
            <p className="text-[11px] font-semibold text-gray-500">
              {t("pricingChooseHint")}
            </p>

            <div
              className="grid grid-cols-1 gap-3 md:grid-cols-2"
              role="radiogroup"
              aria-label={t("pricingModelLabel")}
            >
              {[
                {
                  model: PRICING_MODELS.PREPAID,
                  title: t("pricingPrepaidTitle"),
                  summary: t("pricingPrepaidSummary"),
                },
                {
                  model: PRICING_MODELS.POST_SALE_COMMISSION,
                  title: t("pricingPostSaleTitle"),
                  summary: t("pricingPostSaleSummary"),
                },
              ].map((option) => {
                const selected = isPricingOptionSelected(
                  pricingModel,
                  option.model,
                );
                const isPostSale =
                  option.model === PRICING_MODELS.POST_SALE_COMMISSION;
                const lockedByAmanah = isPostSale && !amanahAcknowledged;
                return (
                  <div
                    key={option.model}
                    data-pricing-model={option.model}
                    role="radio"
                    aria-checked={selected}
                    aria-disabled={lockedByAmanah}
                    tabIndex={0}
                    onClick={() => handleSelectPricing(option.model)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (isPricingSelectionKey(event.key)) {
                        event.preventDefault();
                        handleSelectPricing(option.model);
                      }
                    }}
                    className={`flex cursor-pointer flex-col rounded-2xl border-2 p-4 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 ${
                      selected
                        ? "border-[#dc2626] bg-red-50 shadow-md shadow-red-100 ring-2 ring-red-200"
                        : "border-gray-200 bg-gray-50 hover:border-red-200"
                    }`}
                  >
                    <div className="flex flex-col text-start">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-gray-900">
                          {option.title}
                        </span>
                        {option.model === PRICING_MODELS.PREPAID ? (
                          <CreditCard
                            size={18}
                            className="text-[#dc2626]"
                          />
                        ) : (
                          <ShieldCheck
                            size={18}
                            className="text-[#dc2626]"
                          />
                        )}
                      </span>
                      <span className="mt-1.5 text-xs font-semibold leading-6 text-gray-600">
                        {option.summary}
                      </span>
                    </div>

                    {option.model === PRICING_MODELS.PREPAID ? (
                      <div className="mt-3 space-y-1.5 rounded-xl border border-gray-200 bg-white p-3 text-[11px] font-semibold text-gray-600">
                        <div className="flex items-center justify-between">
                          <span>{t("pricingPrepaidBase")}</span>
                          <span className="font-black text-gray-900">
                            {formatMinorToSar(prepaidPricing.baseAmountMinor)}{" "}
                            {t("currency")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>{t("pricingPrepaidVat")}</span>
                          <span className="font-black text-gray-900">
                            {formatMinorToSar(prepaidPricing.vatAmountMinor)}{" "}
                            {t("currency")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-100 pt-1.5">
                          <span>{t("pricingPrepaidTotal")}</span>
                          <span className="font-black text-[#dc2626]">
                            {formatMinorToSar(prepaidPricing.totalAmountMinor)}{" "}
                            {t("currency")}
                          </span>
                        </div>
                        <p className="flex items-start gap-1.5 pt-1 text-[11px] text-gray-500">
                          <CheckCircle2
                            size={13}
                            className="mt-0.5 flex-shrink-0 text-emerald-600"
                          />
                          {t("pricingPrepaidDuration")}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {t("pricingPrepaidNoCommission")}
                        </p>
                        <p className="text-[11px] text-amber-700">
                          {t("pricingPrepaidUnpublishedHint")}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2.5 rounded-xl border border-gray-200 bg-white p-3 text-[11px] font-semibold text-gray-600">
                        <p className="text-[11px] leading-5 text-gray-600">
                          {t("pricingPostSaleAmanahNote")}
                        </p>
                        <p>{t("pricingPostSaleZeroUpfront")}</p>
                        <p>
                          {t("pricingPostSaleRate")}:{" "}
                          {POST_SALE_COMMISSION_RATE_PERCENT}%
                        </p>
                        <p>{t("pricingPostSalePublished")}</p>
                        <p>{t("pricingPostSaleNoSaleNote")}</p>
                        <div className="flex items-start gap-2 border-t border-gray-100 pt-2">
                          <input
                            id="amanah-acknowledgement"
                            type="checkbox"
                            checked={amanahAcknowledged}
                            disabled={loading}
                            onClick={(event) => event.stopPropagation()}
                            onChange={(e) =>
                              handleAmanahChange(e.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[#dc2626]"
                          />
                          <label
                            htmlFor="amanah-acknowledgement"
                            onClick={(event) => event.stopPropagation()}
                            className="text-[11px] leading-5 text-gray-700"
                          >
                            {t("pricingPostSaleAckLabel")}
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {amanahError && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
              >
                {amanahError}
              </p>
            )}
            {pricingError && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
              >
                {pricingError}
              </p>
            )}
          </div>

          {/* Animal type for Pets; condition options are pet-specific */}
          {isPetSelected && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 mr-2">
                {t("animalType")}
              </label>
              <select
                name="animalType"
                value={form.animalType}
                onChange={handleChange}
                className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium appearance-none"
                required
              >
                <option value="">{t("chooseAnimalType")}</option>
                {ANIMAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(ANIMAL_TYPE_LABEL_KEYS[type])}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t(isPetSelected ? "petCondition" : "condition")}
            </label>
            <div
              className="flex gap-4"
              role="radiogroup"
              aria-label={t(isPetSelected ? "petCondition" : "condition")}
            >
              {getConditionOptionsForCategory(isPetSelected).map((cond) => (
                <button
                  key={cond}
                  type="button"
                  role="radio"
                  aria-checked={form.condition === cond}
                  onClick={() => setForm({ ...form, condition: cond })}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 ${
                    form.condition === cond
                      ? "bg-[#dc2626] text-white shadow-lg shadow-red-100"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {t(getConditionLabelKey(cond))}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("description")}
            </label>
            <textarea
              name="description"
              placeholder={t("descriptionPlaceholder")}
              value={form.description}
              onChange={handleChange}
              className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#dc2626] transition-all outline-none text-sm font-medium min-h-[120px]"
              rows={4}
            />
          </div>

          {/* Images */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 mr-2">
              {t("images")}
            </label>
            <div className="relative group">
              <input
                key={imageInputKey}
                type="file"
                multiple
                accept={LISTING_IMAGE_ACCEPT}
                disabled={loading}
                onChange={handleImagesChange}
                aria-describedby="listing-images-hint"
                aria-invalid={imageError ? "true" : undefined}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
              />
              <div className="border-2 border-dashed border-gray-200 group-hover:border-[#dc2626] transition-colors rounded-2xl p-8 text-center bg-gray-50">
                <div className="flex flex-col items-center gap-2">
                  <Camera
                    className="text-gray-400 group-hover:text-[#dc2626] transition-colors"
                    size={32}
                  />
                  <span className="text-xs font-bold text-gray-400">
                    {images.length > 0
                      ? t("selectedImages")(images.length)
                      : t("uploadImages")}
                  </span>
                </div>
              </div>
            </div>
            <p
              id="listing-images-hint"
              className="text-[11px] font-semibold text-gray-400"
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
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-3 text-sm text-gray-600">
              <input
                id="accept-policies"
                type="checkbox"
                checked={acceptedPolicies}
                onChange={(e) => {
                  setAcceptedPolicies(e.target.checked);
                  if (e.target.checked) setConsentError(false);
                }}
                aria-describedby={consentError ? "policy-consent-error" : undefined}
                className="mt-1 h-4 w-4 accent-[#dc2626]"
              />
              <div>
                <label htmlFor="accept-policies">
                  {t("agreeToPolicies")}
                </label>{" "}
                <Link
                  to="/terms"
                  className="font-semibold text-[#dc2626] underline"
                >
                  {t("termsOfUse")}
                </Link>{" "}
                {t("and")}{" "}
                <Link
                  to="/privacy"
                  className="font-semibold text-[#dc2626] underline"
                >
                  {t("privacyPolicy")}
                </Link>
              </div>
            </div>
            {consentError && (
              <p
                id="policy-consent-error"
                role="alert"
                className="text-sm font-semibold text-red-600"
              >
                {t("policyConsentRequired")}
              </p>
            )}
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
            >
              {submitError}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700"
            >
              {successMessage}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#dc2626] hover:bg-red-700 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-red-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                {t("publishing")}
              </div>
            ) : (
              t("publishListing")
            )}
          </button>
        </form>
      </div>
      <CongratulationsModal
        open={Boolean(celebration)}
        title={celebration ? t(celebration.titleKey) : ""}
        message={celebration ? t(celebration.messageKey) : ""}
        detail={celebration?.listingTitle || ""}
        onClose={closeCelebration}
      />
    </div>
  );
};

export default AddListing;
