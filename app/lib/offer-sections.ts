import type { Product } from "@/app/data/products";
import type { Choices } from "@/app/lib/options";
import type { SiteCopy } from "@/app/lib/site-data";

/** The three parts of the first look, in the order people go through them. */
export const exploreLinks = [
  { key: "food", label: "Foods", href: "/explore/foods" },
  { key: "apparel", label: "Apparel", href: "/explore/apparel" },
  { key: "medical", label: "Medical", href: "/explore/medical" },
] as const;

/** The other pages people need from anywhere. */
export const pageLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "My orders", href: "/account" },
] as const;

/** A slide can show one style of a shop item; the item itself is what goes in the cart. */
export interface Slide extends Product {
  shopItem?: Product;
  preset?: Choices;
}

/** The parts shown as slides; medical has the runway instead. */
export type SlideKey = "food" | "apparel";

export interface OfferSection {
  key: SlideKey;
  label: string;
  /** Second half of the big lettering, after "Nayo". */
  word: string;
  intro: string;
  items: Slide[];
}

const JERSEY_PHOTO = "/apparel-ghana-jerseys.jpg";

/** The jersey is one shop item in two styles, so it gets a slide for the pair and one for each. */
function withStyles(item: Product): Slide[] {
  if (item.image !== JERSEY_PHOTO) return [item];
  return [
    item,
    { ...item, id: `${item.id}-home`, name: `${item.name}, Home`, image: "jersey-home", shopItem: item, preset: { style: "home" } },
    { ...item, id: `${item.id}-away`, name: `${item.name}, Away`, image: "jersey-away", shopItem: item, preset: { style: "away" } },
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
