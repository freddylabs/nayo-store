import Navbar from "@/app/components/Navbar";
import Hero from "@/app/components/Hero";
import ShopCollections from "@/app/components/ShopCollections";
import Testimonials from "@/app/components/Testimonials";
import SectionClose from "@/app/components/SectionClose";
import Footer from "@/app/components/Footer";
import VideoLoader from "@/app/components/VideoLoader";
import ComingSoon from "@/app/components/ComingSoon";
import { COMING_SOON } from "@/app/lib/launch";
import { getCatalog, getCopy } from "@/app/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (COMING_SOON) {
    const copy = await getCopy();
    return (
      <main className="relative">
        <VideoLoader />
        <div className="nayo-home">
          <ComingSoon copy={copy} />
        </div>
      </main>
    );
  }

  const [products, copy] = await Promise.all([getCatalog(), getCopy()]);

  return (
    <main className="relative">
      <VideoLoader />
      <div className="nayo-home">
        <Navbar />
        <Hero copy={copy} />
        <ShopCollections products={products} copy={copy} />
        <Testimonials copy={copy} />
        <SectionClose
          eyebrow={copy.landingCloseEyebrow}
          title={copy.landingCloseTitle}
          body={copy.landingCloseBody}
          href="/contact"
          cta={copy.landingCloseCta}
          tone="light"
        />
        <Footer />
      </div>
    </main>
  );
}
