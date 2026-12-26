import { DELIVERY_END, HANDOVER_DAY, ORDER_DAYS, START_TIME } from "@/app/lib/schedule";
import styles from "./PreorderNote.module.css";

/** How preordering works, shown above the full list. */
export default function PreorderNote() {
  return (
    <section className={styles.note} aria-label="How preordering works">
      <div>
        <h3 className={styles.title}>Order early, enjoy {HANDOVER_DAY}</h3>
        <p>Everything at Nayo is by preorder, so your order is set aside just for you.</p>
      </div>
      <dl className={styles.days}>
        <div>
          <dt>{ORDER_DAYS}</dt>
          <dd>Choose your favorites and place your order.</dd>
        </div>
        <div>
          <dt>{HANDOVER_DAY}</dt>
          <dd>Pickup and delivery begin at {START_TIME}. Deliveries end at {DELIVERY_END}.</dd>
        </div>
      </dl>
    </section>
  );
}
