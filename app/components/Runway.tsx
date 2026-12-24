"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { League_Gothic, Manrope } from "next/font/google";
import { useCart } from "@/app/context/CartContext";
import type { RunwayLook } from "@/app/lib/runway";
import AddToCart from "./AddToCart";
import ExploreHint from "./ExploreHint";
import ExploreNav from "./ExploreNav";
import ListSheet from "./ListSheet";
import styles from "./Runway.module.css";

const wordFont = League_Gothic({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-word",
  display: "block",
  fallback: ["Arial Narrow", "sans-serif"],
});
const uiFont = Manrope({ subsets: ["latin"], variable: "--font-ui", display: "swap" });

/* Depth stops, from -1 (leaving past the product column) to 5 (arriving out of the haze).
   All are shares of the stage, except blur, which is in pixels. */
const KX = [1.2, 0.744, 0.496, 0.346, 0.235, 0.15, 0.085];
/** Leaves room above the line for the lettering. */
const ZOOM = 0.87;
/** On phones the front look stands nearer the middle, so its sleeve is not cut off. */
const KX_SMALL = [1.4, 0.64, 0.44, 0.31, 0.21, 0.14, 0.085];
const KF = [1.14, 0.89, 0.777, 0.704, 0.651, 0.616, 0.59];
const KH = [1.18, 0.832, 0.574, 0.436, 0.334, 0.258, 0.19];
const KB = [0, 0, 1.5, 4, 8, 12, 17];
const KO = [1, 1, 1, 1, 0.86, 0.5, 0];
const DEPTHS = 6;

const wrap = (x: number, n: number) => ((x % n) + n) % n;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export default function Runway({
  looks: given,
  intro,
  children,
}: {
  looks: RunwayLook[];
  intro: string;
  /** The full list, which slides up over everything. */
  children: React.ReactNode;
}) {
  const mainRef = useRef<HTMLElement>(null);
  const stepRef = useRef<(by: number) => void>(() => {});
  const [listOpen, setListOpen] = useState(false);
  const [explored, setExplored] = useState(false);
  const [front, setFront] = useState(0);
  const [choosing, setChoosing] = useState(false);
  /** The cart or the sizes are open over the line. */
  const busy = useCart().state.isOpen || choosing;

  // The line needs at least six places filled, so a short collection goes round again.
  const real = given.length;
  const looks = Array.from({ length: real * Math.ceil(DEPTHS / real) }, (_, i) => given[i % real]);
  const N = looks.length;

  useEffect(() => {
    const main = mainRef.current!;
    const find = (name: string) => main.querySelector<HTMLElement>(`[data-el="${name}"]`)!;
    const all = (name: string) => [...main.querySelectorAll<HTMLElement>(`[data-el="${name}"]`)];
    const stage = find("stage");
    const rail = find("rail");
    const roll = find("roll");
    const people = all("look").map((el) => ({ el, ratio: Number(el.dataset.ratio), blur: "", opacity: "" }));
    const cards = all("card");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 820px)");
    const listeners = new AbortController();
    const { signal } = listeners;

    let W = 0, H = 0, base = 0, card = 0, side = false, dirty = true;
    // Everything on screen is worked out from p, the current look as a decimal.
    let p = calm.matches ? 0 : -1;
    let target = p;
    let shown = 0;
    let last = 0;
    let raf = 0;

    function size() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      base = H * 1.2;
      side = small.matches;
      for (const { el, ratio } of people) {
        el.style.width = `${base * ratio}px`;
        el.style.height = `${base}px`;
      }
      card = side ? 160 : rail.clientHeight / 3;
      for (const el of cards) el.style.height = side ? "100%" : `${card}px`;
      dirty = true;
    }

    function paint() {
      people.forEach((m, i) => {
        let d = wrap(i - p, N);
        if (d > N - 1) d -= N;
        const k = clamp(d + 1, 0, 6);
        const a = Math.floor(k);
        const b = Math.min(6, a + 1);
        const mix = (stops: number[]) => stops[a] + (stops[b] - stops[a]) * (k - a);
        const h = mix(KH) * H * ZOOM;
        const s = h / base;
        const x = mix(side ? KX_SMALL : KX) * W - (h * m.ratio) / 2;
        const y = mix(KF) * H - h;
        m.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        // Divided by the scale so the haze looks the same on screen at any depth.
        const blur = mix(KB) / s;
        const filter = blur < 0.2 ? "none" : `blur(${blur.toFixed(1)}px)`;
        const opacity = mix(KO).toFixed(3);
        if (filter !== m.blur) m.el.style.filter = m.blur = filter;
        if (opacity !== m.opacity) {
          m.el.style.opacity = m.opacity = opacity;
          m.el.style.visibility = opacity === "0.000" ? "hidden" : "visible";
        }
        m.el.style.zIndex = String(100 - Math.round(d * 10));
      });
      const track = card * cards.length;
      cards.forEach((el, i) => {
        let at = wrap(i * card - p * 2 * card, track);
        if (at > track - card) at -= track;
        el.style.transform = side ? `translate3d(${at.toFixed(1)}px,0,0)` : `translate3d(0,${at.toFixed(1)}px,0)`;
      });
      const line = (roll.firstElementChild as HTMLElement).offsetHeight;
      roll.style.transform = `translate3d(0,${(-wrap(p, N) * line).toFixed(1)}px,0)`;
    }

    function frame(now: number) {
      const dt = Math.min(50, now - last) || 16;
      last = now;
      const was = p;
      if (calm.matches) p = target;
      else p += (target - p) * (1 - Math.exp(-dt * 0.0072));
      if (Math.abs(target - p) < 0.0004) p = target;
      if (p !== was || dirty) {
        dirty = false;
        paint();
        const near = wrap(Math.round(p), N);
        if (near !== shown) {
          shown = near;
          setFront(near);
        }
      }
      raf = requestAnimationFrame(frame);
    }

    stepRef.current = (by) => {
      setExplored(true);
      target = Math.round(target) + by;
    };

    // Dragging the line, or the product column, moves both.
    let drag: { x: number; y: number; from: number; moved: number; onRail: boolean } | null = null;
    const begin = (onRail: boolean) => (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as Element).closest("a, button")) return;
      drag = { x: event.clientX, y: event.clientY, from: target, moved: 0, onRail };
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      const by = drag.onRail && !side ? dy : dx;
      drag.moved = Math.max(drag.moved, Math.abs(by));
      target = drag.from + (drag.onRail ? -by / (2 * card) : by / Math.max(150, W * 0.2));
    };
    const release = (event: PointerEvent) => {
      if (!drag) return;
      const { moved, onRail } = drag;
      drag = null;
      setExplored(true);
      if (moved < 6 && !onRail && event.type === "pointerup") {
        const hit = document
          .elementsFromPoint(event.clientX, event.clientY)
          .find((el) => el instanceof HTMLElement && el.dataset.el === "look") as HTMLElement | undefined;
        if (hit) target = Math.round(target) + wrap(Number(hit.dataset.i) - Math.round(target), N);
      } else target = Math.round(target);
    };
    for (const [el, onRail] of [[stage, false], [rail, true]] as const) {
      el.addEventListener("pointerdown", begin(onRail), { signal });
      el.addEventListener("pointermove", move, { signal });
      el.addEventListener("pointerup", release, { signal });
      el.addEventListener("pointercancel", release, { signal });
    }
    let wheelTimer = 0;
    main.addEventListener("wheel", (event) => {
      // On short screens the page itself scrolls, so leave the wheel alone.
      if (event.ctrlKey || document.documentElement.scrollHeight > window.innerHeight + 1) return;
      event.preventDefault();
      setExplored(true);
      target += clamp(event.deltaY + event.deltaX, -120, 120) / 420;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => (target = Math.round(target)), 150);
    }, { signal, passive: false });

    window.addEventListener("keydown", (event) => {
      if (main.closest("[inert]") || event.altKey || event.ctrlKey || event.metaKey) return;
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      setExplored(true);
      target = Math.round(target) + step;
    }, { signal });

    const resizer = new ResizeObserver(size);
    resizer.observe(stage);
    size();
    paint();
    raf = requestAnimationFrame(frame);

    // Lift the cover once the front looks can be drawn, or after 2.5 s regardless.
    let open = false;
    const start = () => {
      if (open || signal.aborted) return;
      open = true;
      main.setAttribute("data-ready", "");
      target = 0;
    };
    const failsafe = window.setTimeout(start, 2500);
    const pictures = people.slice(0, 3).map(({ el }) => el.querySelector("img")!.decode().catch(() => {}));
    Promise.all([document.fonts.ready, ...pictures]).then(start);

    return () => {
      listeners.abort();
      resizer.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
      window.clearTimeout(wheelTimer);
    };
  }, [N]);

  const now = looks[front % N];

  return (
    <>
      <div inert={listOpen || busy} className={`${styles.page} ${wordFont.variable} ${uiFont.variable}`}>
        <header className={styles.head}>
          <Link href="/" className={styles.logo} aria-label="Nayo home">
            <Image src="/Nayo_logo_nav.png" alt="" fill sizes="110px" loading="eager" className="object-contain" />
          </Link>
          <ExploreNav current="medical" className={styles.links} onSeeAll={() => setListOpen(true)} />
        </header>

        <main ref={mainRef} className={styles.main}>
          <section
            data-el="stage"
            className={styles.stage}
            tabIndex={0}
            aria-label="Nayo Medical. Drag, scroll or use the arrow keys to change look."
          >
            <h1 className={styles.word}>Nayo Medical</h1>
            <div className={styles.line} aria-hidden="true">
              {looks.map((look, i) => (
                <div
                  key={i}
                  data-el="look"
                  data-i={i}
                  data-ratio={look.ratio * look.tall}
                  className={styles.look}
                >
                  <span className={look.round ? styles.disc : undefined} style={{ height: `${look.tall * 100}%`, bottom: `${look.lift * 100}%` }}>
                    <Image
                      src={look.src}
                      alt=""
                      fill
                      loading="eager"
                      quality={90}
                      sizes={`${Math.round(120 * look.ratio * look.tall)}vh`}
                      className={look.round ? styles.discPhoto : "object-contain"}
                      draggable={false}
                    />
                  </span>
                </div>
              ))}
            </div>
            <ExploreHint hidden={explored} className={styles.hint} />
          </section>

          <div className={styles.info}>
            <p className={styles.para}>{intro}</p>
            <div className={styles.title}>
            <p className={styles.name} aria-live="polite">
              <span key={now.id} className={styles.swap}>{now.name}</span>
            </p>
            {now.product ? (
              <AddToCart key={now.id} product={now.product} className={styles.add} onChoosing={setChoosing} />
            ) : (
              <p className={styles.pill}>
                <span>Ordering opens soon</span>
              </p>
            )}
            </div>
            <div className={styles.steps}>
              <button type="button" className={styles.arrow} aria-label="Previous look" onClick={() => stepRef.current(-1)}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
              </button>
              <span className={styles.count}>
                <span className={styles.window} aria-hidden="true">
                  <span data-el="roll" className={styles.roll}>
                    {[...looks, looks[0]].map((_, i) => (
                      <b key={i}>{((i % N) % real) + 1}</b>
                    ))}
                  </span>
                </span>
                <span className="sr-only">{(front % real) + 1}</span>/{real}
              </span>
              <button type="button" className={styles.arrow} aria-label="Next look" onClick={() => stepRef.current(1)}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
              </button>
              <button type="button" className={styles.cta} onClick={() => setListOpen(true)}>
                See all items
              </button>
            </div>
          </div>

          <aside data-el="rail" className={styles.rail} aria-label="Pieces in these looks">
            {looks.flatMap((look, i) =>
              look.pieces.map((piece, k) => (
                <article key={`${i}-${piece.id}`} data-el="card" className={`${styles.card} ${k ? styles.alt : ""}`}>
                  <div className={styles.shot}>
                    <span className={piece.round ? styles.round : styles.whole}>
                      <Image
                        src={piece.src}
                        alt=""
                        fill
                        loading="eager"
                        quality={90}
                        sizes="(max-width: 820px) 130px, 20vw"
                        className={piece.round ? "object-cover" : "object-contain"}
                        draggable={false}
                      />
                    </span>
                  </div>
                  <h2>{piece.name}</h2>
                  <div className={styles.cost}>
                    <p>${piece.price.toFixed(2)}</p>
                    <AddToCart short product={piece.product} className={styles.addSmall} onChoosing={setChoosing} />
                  </div>
                </article>
              ))
            )}
          </aside>
          <div className={styles.wait} />
        </main>
      </div>
      <ListSheet open={listOpen} onClose={() => setListOpen(false)}>{children}</ListSheet>
    </>
  );
}
