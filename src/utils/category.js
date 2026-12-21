export const getCategoryName = (category, language) => {
  if (!category) return "";
  return language === "ar"
    ? category.nameAr || category.name
    : category.nameEn || category.name;
};
