export const US_STATES: [code: string, name: string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"],
  ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

/** Hot food is only delivered here. Everything else ships across the US. */
export const FOOD_DELIVERY_STATE = "MD";

export const FOOD_AREA_MESSAGE =
  "We deliver food in Maryland only. Choose pickup, or remove the meals from your cart to have the rest shipped.";

/** Turns "md" or "Maryland" into "MD"; null when it is not a US state. */
export function stateCode(input: string): string | null {
  const value = input.trim().toLowerCase();
  const match = US_STATES.find(
    ([code, name]) => code.toLowerCase() === value || name.toLowerCase() === value
  );
  return match?.[0] ?? null;
}

/** Why this address cannot be served, or null when it can. */
export function deliveryProblem(
  address: { region: string; postalCode: string },
  hasFood: boolean
): string | null {
  const state = stateCode(address.region);
  if (!state) return "Choose a US state for delivery.";
  if (!/^\d{5}(-\d{4})?$/.test(address.postalCode)) return "Enter a 5-digit ZIP code.";
  if (!hasFood) return null;
  // Maryland ZIP codes run from 206 to 219.
  const prefix = Number(address.postalCode.slice(0, 3));
  const inMaryland = state === FOOD_DELIVERY_STATE && prefix >= 206 && prefix <= 219;
  return inMaryland ? null : FOOD_AREA_MESSAGE;
}
