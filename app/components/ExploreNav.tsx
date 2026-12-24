"use client";

import Link from "next/link";
import { exploreLinks, pageLinks } from "@/app/lib/offer-sections";
import CartButton from "./CartButton";
import styles from "./ExploreNav.module.css";

/** The links at the top of the foods, apparel and medical pages. */
export default function ExploreNav({
  current,
  className,
  onSeeAll,
}: {
  current: (typeof exploreLinks)[number]["key"];
  className: string;
  onSeeAll: () => void;
}) {
  return (
    <nav className={`${styles.nav} ${className}`} aria-label="Main">
      {exploreLinks.map(({ key, label, href }) => (
        <Link key={key} data-el="nav" href={href} aria-current={key === current ? "page" : undefined} draggable={false}>
          {label}
        </Link>
      ))}
      <button data-el="nav" type="button" onClick={onSeeAll}>
        See all
      </button>
      <span className={styles.break} />
      {pageLinks.map(({ label, href }) => (
        <Link key={href} data-el="nav" href={href} className={styles.page} draggable={false}>
          {label}
        </Link>
      ))}
      <CartButton />
    </nav>
  );
}
