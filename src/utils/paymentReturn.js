/**
 * Extract only lookup hints from a MyFatoorah browser-return URL.
 *
 * The provider redirect is untrusted input: status/amount/currency query
 * parameters are intentionally ignored and never treated as payment proof.
 * The backend re-queries MyFatoorah before changing any state.
 */

const firstValue = (params, names) => {
  for (const name of names) {
    const value = params.get(name);
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

export const getPaymentReturnLookup = (search = "") => {
  const params = new URLSearchParams(typeof search === "string" ? search : "");
  return {
    paymentId: firstValue(params, ["paymentId", "PaymentId", "payment_id"]),
    invoiceId: firstValue(params, ["invoiceId", "InvoiceId", "invoice_id"]),
  };
};

export const hasPaymentReturnLookup = (lookup) =>
  Boolean(lookup && (lookup.paymentId || lookup.invoiceId));
