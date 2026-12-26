import LegalPage, { LegalSection } from "@/app/components/LegalPage";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
} from "@/app/lib/checkout";
import { DELIVERY_END, HANDOVER_DAY, ORDER_DAYS, START_TIME } from "@/app/lib/schedule";

export default function ShippingPage() {
  return (
    <LegalPage title="Shipping & Fulfillment" updated="December 25, 2026">
      <p>
        Nayo Ltd. fulfills orders by <strong>pickup</strong> or{" "}
        <strong>delivery</strong>. Food is delivered in Maryland only. Apparel
        and health items ship anywhere in the US with UPS.
      </p>

      <LegalSection title="How preordering works">
        <p>
          Everything at Nayo is by preorder. Orders are open from{" "}
          <strong>{ORDER_DAYS}</strong>, so choose your favorites early in the
          week and look forward to {HANDOVER_DAY}.
        </p>
        <p>
          Pickup and local delivery begin on <strong>{HANDOVER_DAY}</strong> at{" "}
          <strong>{START_TIME}</strong>, and deliveries end at{" "}
          <strong>{DELIVERY_END}</strong>. We will confirm timing by phone or
          email when needed.
        </p>
      </LegalSection>

      <LegalSection title="Pickup">
        <p>
          Choose pickup at checkout. There is no pickup fee. Have your order
          name or confirmation ready when you collect. Meals are prepared to
          order, please allow time for cooking on busy days.
        </p>
      </LegalSection>

      <LegalSection title="Delivery">
        <p>
          Choose delivery at checkout and enter a complete address. Delivery
          is ${DELIVERY_FEE.toFixed(2)} per order. Delivery is free when your
          subtotal is ${FREE_DELIVERY_THRESHOLD} or more.
        </p>
        <p>
          <strong>Food</strong> is delivered to Maryland addresses only.
          Outside Maryland, please choose pickup for meals.
        </p>
        <p>
          <strong>Apparel and health items</strong> ship across the US with
          UPS. We email your tracking number when your order ships.
        </p>
        <p>
          Someone should be available to receive the order during the agreed
          window. If we cannot complete delivery because of an incomplete
          address or no one to receive it, we will contact you at{" "}
          <a href="tel:+12406006103" className="text-nayo-green font-semibold">
            +1 (240) 600-6103
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Apparel, food, and health">
        <p>
          Clothing and healthcare uniforms are packed for pickup, delivery or
          UPS shipping. Meals are packed for travel. Please refrigerate
          perishable food promptly and eat it within a safe time.
        </p>
      </LegalSection>

      <LegalSection title="Delays and issues">
        <p>
          Weather, traffic, or kitchen volume can delay a slot. If something
          is missing or damaged, contact us the same day so we can make it
          right. Food that has been prepared cannot usually be returned, but
          we will correct an error on our side.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about an order:{" "}
          <a href="tel:+12406006103" className="text-nayo-green font-semibold">
            +1 (240) 600-6103
          </a>{" "}
          or{" "}
          <a
            href="mailto:info@nayo.market"
            className="text-nayo-green font-semibold"
          >
            info@nayo.market
          </a>
          . Nayo Ltd.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
