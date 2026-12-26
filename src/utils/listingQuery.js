export const LISTINGS_PAGE_SIZE = 12;

// UI sort option -> value expected by GET /listings
const SORT_PARAMS = {
  newest: "newest",
  priceAsc: "price-asc",
  priceDesc: "price-desc",
};

export const buildListingParams = ({
  page = 1,
  search = "",
  category = "all",
  sortBy = "newest",
} = {}) => {
  const params = {
    page,
    limit: LISTINGS_PAGE_SIZE,
    sort: SORT_PARAMS[sortBy] || SORT_PARAMS.newest,
  };
  const query = search.trim();
  if (query) params.search = query;
  if (category && category !== "all") params.category = category;
  return params;
};

export const parseListingPage = (body) => {
  const items = Array.isArray(body?.data) ? body.data : [];
  const { total = items.length, page = 1, limit = LISTINGS_PAGE_SIZE } =
    body?.pagination || {};
  return { items, total, hasMore: items.length > 0 && page * limit < total };
};

// A listing published between two requests shifts the pages, so the next page
// can repeat an item that is already displayed.
export const mergeListings = (current, incoming) => {
  const seen = new Set(current.map((listing) => listing._id));
  return [...current, ...incoming.filter((listing) => !seen.has(listing._id))];
};
