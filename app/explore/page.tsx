import type { Metadata } from "next";
import OfferList from "@/app/components/OfferList";
import OfferSlider from "@/app/components/OfferSlider";
import { getOfferSection } from "@/app/lib/offer-sections";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nayo: a first look at what we offer",
  description: "A first look at Nayo food, apparel and medical wear.",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [products, copy, { show }] = await Promise.all([getCatalog(), getCopy(), searchParams]);
  const apparel = show === "apparel";
  const section = getOfferSection(apparel ? "apparel" : "food", products, copy);
  return (
    <OfferSlider
      key={section.key}
      section={section}
      next={
        apparel
          ? { href: "/explore/medical", label: "View medical" }
          : { href: "/explore?show=apparel", label: "View apparel" }
      }
    >
      <OfferList products={products} copy={copy} />
    </OfferSlider>
  );
}
