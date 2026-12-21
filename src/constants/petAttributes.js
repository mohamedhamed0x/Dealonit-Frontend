export const ANIMAL_TYPES = [
  "cat",
  "dog",
  "bird",
  "fish",
  "rabbit",
  "horse",
  "sheep",
  "goat",
  "camel",
  "other",
];

export const ANIMAL_TYPE_LABEL_KEYS = {
  cat: "animalTypeCat",
  dog: "animalTypeDog",
  bird: "animalTypeBird",
  fish: "animalTypeFish",
  rabbit: "animalTypeRabbit",
  horse: "animalTypeHorse",
  sheep: "animalTypeSheep",
  goat: "animalTypeGoat",
  camel: "animalTypeCamel",
  other: "animalTypeOther",
};

export const ANIMAL_TYPE_LABELS = {
  cat: { ar: "قط", en: "Cat" },
  dog: { ar: "كلب", en: "Dog" },
  bird: { ar: "طائر", en: "Bird" },
  fish: { ar: "سمكة", en: "Fish" },
  rabbit: { ar: "أرنب", en: "Rabbit" },
  horse: { ar: "حصان", en: "Horse" },
  sheep: { ar: "خروف", en: "Sheep" },
  goat: { ar: "ماعز", en: "Goat" },
  camel: { ar: "جمل", en: "Camel" },
  other: { ar: "أخرى", en: "Other" },
};

export const getAnimalTypeLabel = (value, language) => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();
  const entry = ANIMAL_TYPE_LABELS[normalized];
  if (!entry) return "";
  return entry[language === "ar" ? "ar" : "en"];
};

const normalizeText = (value) =>
  String(value || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ؤ]/g, "و")
    .replace(/[ئ]/g, "ي")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export const isPetCategory = (category) => {
  if (!category) return false;
  const variants = [
    category.nameEn,
    category.nameAr,
    category.name,
    category.slug,
  ]
    .map(normalizeText)
    .filter(Boolean);

  return variants.some(
    (value) =>
      /\bpets?\b/.test(value) ||
      /\banimals?\b/.test(value) ||
      value.includes("حيوان") ||
      value.includes("اليفه"),
  );
};
