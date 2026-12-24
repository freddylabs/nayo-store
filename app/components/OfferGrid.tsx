import Image from "next/image";
import type { Product } from "@/app/data/products";
import AddToCart from "./AddToCart";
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

/** What comes on the plate, and what can be added to it. */
function plateLine({ meal }: Product) {
  if (!meal) return null;
  const from = Math.min(...meal.extras.map((extra) => extra.price));
  return [
    meal.included.length && `Comes with ${meal.included.map((side) => side.name).join(", ")}.`,
    meal.extras.length && `Add sides from $${from.toFixed(2)}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Items with their details, price and a button to add them to the cart. */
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
          <p className={styles.about}>{plateLine(item) ?? item.description}</p>
          <div className={styles.buy}>
            <p className={styles.price}>${item.price.toFixed(2)}</p>
            <AddToCart product={item} className={styles.add} />
          </div>
        </li>
      ))}
    </ul>
  );
}
