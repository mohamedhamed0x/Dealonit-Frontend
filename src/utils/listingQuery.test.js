import test from "node:test";
import assert from "node:assert/strict";
import {
  LISTINGS_PAGE_SIZE,
  buildListingParams,
  mergeListings,
  parseListingPage,
} from "./listingQuery.js";

test("buildListingParams maps UI filters to API params", () => {
  assert.deepEqual(
    buildListingParams({
      page: 3,
      search: "  car ",
      category: "cat-1",
      sortBy: "priceAsc",
    }),
    {
      page: 3,
      limit: LISTINGS_PAGE_SIZE,
      sort: "price-asc",
      search: "car",
      category: "cat-1",
    },
  );
});

test("buildListingParams omits empty search and the all category", () => {
  assert.deepEqual(buildListingParams({ search: " ", category: "all" }), {
    page: 1,
    limit: LISTINGS_PAGE_SIZE,
    sort: "newest",
  });
});

test("parseListingPage reports whether more pages exist", () => {
  const data = [{ _id: "a" }];
  const parse = (page) =>
    parseListingPage({ data, pagination: { total: 25, page, limit: 12 } });
  assert.equal(parse(2).hasMore, true);
  assert.equal(parse(3).hasMore, false);
  assert.equal(parse(1).total, 25);
});

test("mergeListings drops items already displayed", () => {
  assert.deepEqual(
    mergeListings([{ _id: "a" }, { _id: "b" }], [{ _id: "b" }, { _id: "c" }]),
    [{ _id: "a" }, { _id: "b" }, { _id: "c" }],
  );
});
