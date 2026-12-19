export const APP_NAME = "KrishiHaat";
export const APP_TAGLINE = "Pre-order Bangladesh's harvest, before it is picked.";

export const VERIFICATION_MESSAGE =
  "Your account is waiting for admin verification. You can create batches after you are verified.";

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export const BATCH_STATUSES = ["open", "dispatched", "delivered", "cancelled"] as const;

export const BATCH_SORT_OPTIONS = [
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "harvest-asc", label: "Harvest date: soonest" },
] as const;

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 9;
