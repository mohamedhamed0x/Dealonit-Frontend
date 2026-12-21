import test from "node:test";
import assert from "node:assert/strict";
import {
  getPaymentReturnLookup,
  hasPaymentReturnLookup,
} from "./paymentReturn.js";

test("getPaymentReturnLookup extracts only provider lookup hints", () => {
  assert.deepEqual(
    getPaymentReturnLookup("?paymentId=mf-123&invoiceId=inv-9"),
    { paymentId: "mf-123", invoiceId: "inv-9" },
  );
  assert.deepEqual(
    getPaymentReturnLookup(
      "?status=paid&paymentStatus=PAID&amount=1&currency=KWD&paymentId=%20mf-456%20",
    ),
    { paymentId: "mf-456", invoiceId: "" },
  );
});

test("getPaymentReturnLookup supports provider casing and ignores empty values", () => {
  assert.deepEqual(
    getPaymentReturnLookup("?PaymentId=123&InvoiceId=456"),
    { paymentId: "123", invoiceId: "456" },
  );
  assert.deepEqual(
    getPaymentReturnLookup("?paymentId=&invoiceId=%20%20"),
    { paymentId: "", invoiceId: "" },
  );
  assert.deepEqual(getPaymentReturnLookup(""), {
    paymentId: "",
    invoiceId: "",
  });
});

test("hasPaymentReturnLookup requires a provider reference", () => {
  assert.equal(hasPaymentReturnLookup(null), false);
  assert.equal(hasPaymentReturnLookup({ paymentId: "", invoiceId: "" }), false);
  assert.equal(hasPaymentReturnLookup({ paymentId: "123", invoiceId: "" }), true);
  assert.equal(hasPaymentReturnLookup({ paymentId: "", invoiceId: "456" }), true);
});
