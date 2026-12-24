import type { Metadata } from "next";
import OfferList from "@/app/components/OfferList";
import OfferSlider from "@/app/components/OfferSlider";
import { getOfferSection } from "@/app/lib/offer-sections";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nayo Foods: a first look",
  description: "Nayo plates with their sides and prices.",
};

export default async function ExploreFoodsPage() {
  const [products, copy] = await Promise.all([getCatalog(), getCopy()]);
  return (
    <OfferSlider section={getOfferSection("food", products, copy)} next={{ href: "/explore/apparel", label: "View apparel" }}>
      <OfferList products={products} copy={copy} />
    </OfferSlider>
  );
}
