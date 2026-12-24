import styles from "./ExploreHint.module.css";

/** Shows people they can move the page along, until they do. */
export default function ExploreHint({ hidden, className = "" }: { hidden: boolean; className?: string }) {
  return (
    <p className={`${styles.hint} ${hidden ? styles.gone : ""} ${className}`} aria-hidden={hidden}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0V10.500l5 1a2.300 2.300 0 0 1 1.800 2.600l-.8 4.200A3.400 3.400 0 0 1 15 21h-2.500a3.400 3.400 0 0 1-2.700-1.300L6 14.700a1.500 1.500 0 0 1 2.200-2.100L9 13.400Z" />
        <path d="M5.500 5H2m0 0 1.800-1.800M2 5l1.800 1.800M16 5h6m0 0-1.800-1.800M22 5l-1.800 1.800" />
      </svg>
      <span className={styles.mouse}>Drag, scroll or use the arrows to explore</span>
      <span className={styles.touch}>Swipe or tap the arrows to explore</span>
    </p>
  );
}
