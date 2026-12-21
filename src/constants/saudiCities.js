export const SAUDI_CITIES = [
  { code: "riyadh", nameAr: "الرياض", nameEn: "Riyadh" },
  { code: "jeddah", nameAr: "جدة", nameEn: "Jeddah" },
  { code: "makkah", nameAr: "مكة المكرمة", nameEn: "Makkah" },
  { code: "madinah", nameAr: "المدينة المنورة", nameEn: "Madinah" },
  { code: "dammam", nameAr: "الدمام", nameEn: "Dammam" },
  { code: "khobar", nameAr: "الخبر", nameEn: "Al Khobar" },
  { code: "dhahran", nameAr: "الظهران", nameEn: "Dhahran" },
  { code: "taif", nameAr: "الطائف", nameEn: "Taif" },
  { code: "tabuk", nameAr: "تبوك", nameEn: "Tabuk" },
  { code: "buraidah", nameAr: "بريدة", nameEn: "Buraidah" },
  { code: "khamis_mushait", nameAr: "خميس مشيط", nameEn: "Khamis Mushait" },
  { code: "abha", nameAr: "أبها", nameEn: "Abha" },
  { code: "hail", nameAr: "حائل", nameEn: "Hail" },
  { code: "najran", nameAr: "نجران", nameEn: "Najran" },
  { code: "jazan", nameAr: "جازان", nameEn: "Jazan" },
  { code: "yanbu", nameAr: "ينبع", nameEn: "Yanbu" },
  { code: "jubail", nameAr: "الجبيل", nameEn: "Jubail" },
  { code: "qatif", nameAr: "القطيف", nameEn: "Qatif" },
  { code: "hofuf", nameAr: "الهفوف", nameEn: "Hofuf" },
  { code: "arar", nameAr: "عرعر", nameEn: "Arar" },
  { code: "sakaka", nameAr: "سكاكا", nameEn: "Sakaka" },
  { code: "al_baha", nameAr: "الباحة", nameEn: "Al Baha" },
];

export const normalizeCityCode = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

export const getSaudiCity = (value) => {
  const code = normalizeCityCode(value);
  return SAUDI_CITIES.find((city) => city.code === code) || null;
};

export const isValidSaudiCity = (value) => Boolean(getSaudiCity(value));

export const getSaudiCityName = (value, language = "ar") => {
  const city = getSaudiCity(value);
  if (!city) return "";
  return language === "ar" ? city.nameAr : city.nameEn;
};

export const getListingLocationLabel = (listing, language = "ar") => {
  if (!listing) return "";
  const cityName = getSaudiCityName(listing.city, language);
  if (cityName) return cityName;
  return listing.location || listing.city || "";
};
