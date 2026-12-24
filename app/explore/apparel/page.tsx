import type { Metadata } from "next";
import OfferList from "@/app/components/OfferList";
import OfferSlider from "@/app/components/OfferSlider";
import { getOfferSection } from "@/app/lib/offer-sections";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nayo Apparel: a first look",
  description: "Nayo clothing, one look at a time.",
};

export default async function ExploreApparelPage() {
  const [products, copy] = await Promise.all([getCatalog(), getCopy()]);
  return (
    <OfferSlider section={getOfferSection("apparel", products, copy)} next={{ href: "/explore/medical", label: "View medical" }}>
      <OfferList products={products} copy={copy} />
    </OfferSlider>
  );
}
