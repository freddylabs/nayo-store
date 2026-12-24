"use client";

import { useRef } from "react";
import { ShoppingCart, X } from "lucide-react";
import styles from "./SoonCart.module.css";

/** The cart before launch: people can see it, and it says we open soon. */
export default function SoonCart({
  className = "",
  onOpen,
  onClose,
}: {
  className?: string;
  onOpen?: () => void;
  onClose?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        data-el="nav"
        className={`${styles.button} ${className}`}
        aria-haspopup="dialog"
        onClick={() => {
          onOpen?.();
          ref.current?.showModal();
        }}
      >
        <ShoppingCart size="1.15em" aria-hidden="true" />
        Cart
      </button>
      {/* A click that lands on the dialog itself, not its panel, is a click on the backdrop. */}
      <dialog
        ref={ref}
        className={styles.cart}
        aria-labelledby="soon-cart-title"
        onClose={onClose}
        onClick={(event) => event.target === event.currentTarget && close()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <div className={styles.panel}>
          <div className={styles.top}>
            <h2 id="soon-cart-title">Your cart</h2>
            <button type="button" className={styles.x} aria-label="Close cart" onClick={close}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.body}>
            <span className={styles.icon}>
              <ShoppingCart size={40} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className={styles.title}>We open soon</p>
            <p>Our shop isn&rsquo;t taking orders yet. Have a look around, and come back to fill your cart when we open.</p>
          </div>
          <button type="button" className={styles.keep} onClick={close}>
            Keep exploring
          </button>
        </div>
      </dialog>
    </>
  );
}
