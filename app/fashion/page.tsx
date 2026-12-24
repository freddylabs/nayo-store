import { redirect } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import FashionSection from "@/app/components/FashionSection";
import { COMING_SOON, shopLinks } from "@/app/lib/launch";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export default async function FashionPage() {
  if (COMING_SOON) redirect(shopLinks.apparel);
  const [products, copy] = await Promise.all([getCatalog(), getCopy()]);
  return (
    <main className="relative bg-nayo-white min-h-screen">
      <Navbar />
      <div className="pt-[5.75rem] sm:pt-[6.5rem]">
        <FashionSection
          products={products.filter((item) => item.category === "fashion")}
          copy={copy}
        />
      </div>
      <Footer />
    </main>
  );
}
