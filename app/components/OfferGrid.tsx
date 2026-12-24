import Image from "next/image";
import type { Product } from "@/app/data/products";
import styles from "./OfferGrid.module.css";

const kindLabel: Record<Product["category"], string> = {
  food: "Food",
  fashion: "Apparel",
  health: "Medical",
  culture: "Culture",
};

/** Clothes are shown whole so sleeves and hems are not cut off. */
const photoFit: Partial<Record<Product["category"], string>> = {
  fashion: "object-contain",
  health: "object-cover object-top",
};

/** Items with their prices, for looking only: no cart and no links into the shop. */
export default function OfferGrid({ items }: { items: Product[] }) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={item.id}>
          <div className={styles.photo}>
            <Image
              src={item.image}
              alt=""
              fill
              quality={90}
              sizes="(max-width: 700px) 50vw, 25vw"
              className={photoFit[item.category] ?? "object-cover"}
            />
          </div>
          <p className={styles.kind}>{kindLabel[item.category]}</p>
          <h4 className={styles.name}>{item.name}</h4>
          <p className={styles.price}>${item.price.toFixed(2)}</p>
        </li>
      ))}
    </ul>
  );
}
