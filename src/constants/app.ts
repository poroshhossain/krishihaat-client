export const APP_NAME = "KrishiHaat";
export const APP_TAGLINE = "Pre-order Bangladesh's harvest, before it is picked.";

export const VERIFICATION_MESSAGE =
  "Your account is waiting for admin verification. You can create batches after you are verified.";

/** Licensed remote photography (Unsplash) for the marketing pages. */
export const PHOTO = {
  hero: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80",
  about: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1400&q=80",
  freshness: "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?auto=format&fit=crop&w=1400&q=80",
  farmers: "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1400&q=80",
} as const;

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
