import type { Product } from "@/app/data/products";
import type { SiteCopy } from "@/app/lib/site-data";

/** The three parts of the first look, in the order people go through them. */
export const exploreLinks = [
  { key: "food", label: "Foods", href: "/explore" },
  { key: "apparel", label: "Apparel", href: "/explore?show=apparel" },
  { key: "medical", label: "Medical", href: "/explore/medical" },
] as const;

/** The parts shown as slides; medical has the runway instead. */
export type SlideKey = "food" | "apparel";

export interface OfferSection {
  key: SlideKey;
  label: string;
  /** Second half of the big lettering, after "Nayo". */
  word: string;
  intro: string;
  items: Product[];
}

const JERSEY_PHOTO = "/apparel-ghana-jerseys.jpg";

/** The jersey is one shop item in two styles, so it gets a slide for the pair and one for each. */
function withStyles(item: Product): Product[] {
  if (item.image !== JERSEY_PHOTO) return [item];
  return [
    item,
    { ...item, id: `${item.id}-home`, name: `${item.name}, Home`, image: "jersey-home" },
    { ...item, id: `${item.id}-away`, name: `${item.name}, Away`, image: "jersey-away" },
  ];
}

export function getOfferSection(key: SlideKey, products: Product[], copy: SiteCopy): OfferSection {
  return key === "food"
    ? {
        key,
        label: "Foods",
        word: "Foods",
        intro: copy.foodIntro,
        items: products.filter((item) => item.category === "food"),
      }
    : {
        key,
        label: "Apparel",
        word: "Apparel",
        intro: copy.apparelIntro,
        items: products.filter((item) => item.category === "fashion").flatMap(withStyles),
      };
}
