import type { Product } from "@/app/data/products";
import type { SiteCopy } from "@/app/lib/site-data";
import { posterFont } from "@/app/lib/poster-font";
import Footer from "./Footer";
import OfferGrid from "./OfferGrid";
import PreorderNote from "./PreorderNote";
import styles from "./OfferList.module.css";

const GROUPS: { title: string; category: Product["category"] }[] = [
  { title: "Foods", category: "food" },
  { title: "Apparel", category: "fashion" },
  { title: "Medical", category: "health" },
];

/** Everything in the collection with its price. */
export default function OfferList({ products, copy }: { products: Product[]; copy: SiteCopy }) {
  return (
    <div className={posterFont.variable}>
      <div className={styles.offer}>
        <h2 className={styles.title}>{copy.soonOfferTitle}</h2>
        <p className={styles.body}>{copy.soonOfferBody}</p>
        <PreorderNote />
        {GROUPS.map(({ title, category }) => {
          const items = products.filter((item) => item.category === category);
          return (
            items.length > 0 && (
              <section key={category} className={styles.group}>
                <h3 className={styles.groupTitle}>{title}</h3>
                <OfferGrid items={items} />
              </section>
            )
          );
        })}
      </div>
      <Footer />
    </div>
  );
}
