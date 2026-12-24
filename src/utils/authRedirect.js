export const isAdminUser = (user) =>
  String(user?.role || "")
    .trim()
    .toLowerCase() === "admin";

/**
 * Single source of truth for where an authenticated user belongs after leaving
 * the login screen. Customers land on the homepage "/" ; admins keep the
 * existing "/admin" dashboard route.
 */
export const getPostLoginDestination = (user) =>
  isAdminUser(user) ? "/admin" : "/";
