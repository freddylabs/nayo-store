import Link from "next/link";
import type { Product } from "@/app/data/products";
import type { SiteCopy } from "@/app/lib/site-data";
import { posterFont } from "@/app/lib/poster-font";
import OfferGrid from "./OfferGrid";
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
      <footer className={styles.footer}>
        <p>
          <a href="mailto:info@nayo.market">info@nayo.market</a>
          <a href="tel:+12403083183">+1 (240) 308-3183</a>
        </p>
        <p>
          <span>© {new Date().getFullYear()} Nayo Ltd.</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </p>
      </footer>
    </div>
  );
}
