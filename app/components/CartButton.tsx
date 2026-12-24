"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import styles from "./ExploreNav.module.css";

/** Opens the cart and shows how many items are in it. */
export default function CartButton({ className = "" }: { className?: string }) {
  const { dispatch, totalItems } = useCart();
  return (
    <button
      type="button"
      data-el="nav"
      className={`${styles.cart} ${className}`}
      onClick={() => dispatch({ type: "OPEN_CART" })}
    >
      <ShoppingCart size="1.15em" aria-hidden="true" />
      Cart
      {totalItems > 0 && (
        <b className={styles.count}>
          {totalItems}
          <span className="sr-only"> {totalItems === 1 ? "item" : "items"}</span>
        </b>
      )}
    </button>
  );
}
