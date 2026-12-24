import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import type { SiteCopy } from "@/app/lib/site-data";
import { posterFont } from "@/app/lib/poster-font";
import { pageLinks } from "@/app/lib/offer-sections";
import CartButton from "./CartButton";
import styles from "./ComingSoon.module.css";

export default function ComingSoon({ copy }: { copy: SiteCopy }) {
  return (
    <div className={posterFont.variable}>
      <section className={styles.stage}>
        <div className={styles.logo}>
          <Image src="/Nayo_logo_nav.png" alt="Nayo" fill preload sizes="90px" className="object-contain" />
        </div>

        <nav className={styles.nav} aria-label="Main">
          <details className={styles.menu}>
            <summary>
              <Menu size={18} aria-hidden="true" /> Menu
            </summary>
            <div>
              {pageLinks.map(({ label, href }) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </div>
          </details>
          {pageLinks.map(({ label, href }) => (
            <Link key={href} href={href} className={styles.wide}>{label}</Link>
          ))}
          <CartButton />
        </nav>

        <div className={styles.sheet} aria-hidden="true">
          <span className={`${styles.block} ${styles.blockA}`} />
          <span className={`${styles.block} ${styles.blockB}`} />
          <span className={`${styles.block} ${styles.blockC}`} />
          <span className={styles.card} />
        </div>

        <div className={styles.words}>
          <h1 className={styles.title}>
            <span className={`${styles.small} ${styles.first}`}>
              {copy.soonLine1} <i className={styles.tri} aria-hidden="true" />
            </span>{" "}
            <span className={styles.big}>{copy.soonLine2}</span>{" "}
            <span className={`${styles.small} ${styles.last}`}>
              <i className={`${styles.tri} ${styles.triBig}`} aria-hidden="true" /> {copy.soonLine3}
            </span>
          </h1>
          <p className={styles.note}>{copy.soonNote}</p>
          <Link href="/explore/foods" className={styles.button}>
            {copy.soonButton}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.jerseys}>
          <Image src="/cutouts/jerseys.webp" alt="Ghana Black Stars jerseys" fill loading="eager" decoding="sync" sizes="(max-width: 700px) 60vw, 36vw" className="object-contain object-top" />
        </div>
        <div className={styles.dresses}>
          <Image src="/cutouts/nurse-dresses.webp" alt="Nayo nurse scrub dresses" fill loading="eager" decoding="sync" sizes="(max-width: 700px) 60vw, 36vw" className="object-contain object-top" />
        </div>
        <div className={styles.stethoscope}>
          <Image src="/cutouts/stethoscope.webp" alt="Nayo stethoscope" fill loading="eager" decoding="sync" sizes="(max-width: 700px) 45vw, 25vw" className="object-contain" />
        </div>
        <div className={styles.plate}>
          <Image src="/food-ampesi-plantain.jpg" alt="Plantain ampesi with fish and eggs" fill loading="eager" decoding="sync" quality={90} sizes="(max-width: 700px) 45vw, 25vw" className="object-cover" style={{ objectPosition: "50% 78%" }} />
        </div>
      </section>

    </div>
  );
}
