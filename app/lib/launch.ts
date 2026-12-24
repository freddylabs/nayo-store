/**
 * While true, the homepage is the "coming soon" page. People can fill a cart
 * and enter their details, but checkout stops before any payment.
 * Set to false to bring back the full shop homepage and take orders.
 */
export const COMING_SOON: boolean = true;

export const NOT_OPEN_MESSAGE =
  "We're not open yet, so we can't process your order for now. You have not been charged.";

/** Where the parts of the shop live: the first look before launch, the shop pages after. */
export const shopLinks = COMING_SOON
  ? { food: "/explore/foods", apparel: "/explore/apparel", health: "/explore/medical" }
  : { food: "/food", apparel: "/fashion", health: "/health" };
