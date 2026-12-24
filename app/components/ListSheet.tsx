"use client";

import { useEffect, useRef } from "react";
import styles from "./ListSheet.module.css";

/** The full list, which slides up over the page. The page behind it should be inert while it is open. */
export default function ListSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    ref.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      // The cart or a plate may be open on top; that closes first.
      if (event.key === "Escape" && !document.querySelector("[data-overlay]")) closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      inert={!open}
      aria-label="Everything we offer"
      className={`${styles.list} ${open ? styles.open : ""}`}
    >
      <button type="button" className={styles.back} onClick={onClose}>
        Back
      </button>
      {children}
    </section>
  );
}
