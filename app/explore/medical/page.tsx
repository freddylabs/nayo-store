import type { Metadata } from "next";
import { redirect } from "next/navigation";
import OfferList from "@/app/components/OfferList";
import Runway from "@/app/components/Runway";
import { getRunway } from "@/app/lib/runway";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nayo Medical: a first look",
  description: "Nayo scrubs, scrub dresses and medical accessories, one look at a time.",
};

export default async function ExploreMedicalPage() {
  const [products, copy] = await Promise.all([getCatalog(), getCopy()]);
  const looks = getRunway(products);
  if (looks.length === 0) redirect("/explore/foods");
  return (
    <Runway looks={looks} intro={copy.healthIntro}>
      <OfferList products={products} copy={copy} />
    </Runway>
  );
}
