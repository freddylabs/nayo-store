"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { League_Gothic, Manrope } from "next/font/google";
import type { Product } from "@/app/data/products";
import { decay, sampled } from "@/app/lib/motion-curves";
import { type OfferSection, type SlideKey } from "@/app/lib/offer-sections";
import { useCart } from "@/app/context/CartContext";
import AddToCart from "./AddToCart";
import ExploreHint from "./ExploreHint";
import ExploreNav from "./ExploreNav";
import ListSheet from "./ListSheet";
import styles from "./OfferSlider.module.css";

const wordFont = League_Gothic({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-word",
  display: "block",
  fallback: ["Arial Narrow", "sans-serif"],
});

const uiFont = Manrope({ subsets: ["latin"], variable: "--font-ui", display: "swap" });

type Size = "small" | "big";
/** A cut-out stands on its own; anything else is shown inside the round white rim. */
type Look = { src: string; cut?: boolean };

const bowl = (name: string): Record<Size, Look> => ({
  big: { src: `/bowls/${name}-big.webp` },
  small: { src: `/bowls/${name}-small.webp` },
});
const plate = (name: string): Record<Size, Look> => ({
  big: { src: `/pieces/${name}-big.webp` },
  small: { src: `/pieces/${name}-small.webp` },
});
/** Prepared pictures for each shop photo. A photo that is not listed is shown as it is. */
const looks: Record<string, Record<Size, Look>> = {
  "/hero-food.png": bowl("jollof-beef"),
  "/food-jollof-chicken.jpg": bowl("jollof-chicken"),
  "/food-jollof-goat.jpg": bowl("jollof-goat"),
  "/food-kenkey-platter.jpg": bowl("kenkey"),
  "/food-ampesi-plantain.jpg": bowl("plantain-ampesi"),
  "/food-ampesi-yam-kontomire.jpg": bowl("yam-kontomire"),
  "/apparel-ghana-jerseys.jpg": {
    big: { src: "/cutouts/jerseys.webp", cut: true },
    small: { src: "/pieces/jersey-home-small.webp" },
  },
  "jersey-home": plate("jersey-home"),
  "jersey-away": plate("jersey-away"),
};

function look(item: Product, size: Size): Look {
  return looks[item.image]?.[size] ?? { src: item.image };
}

/**
 * Shades of green for food, then a small step cooler for apparel.
 * All are deep enough for the small white text to stay readable.
 */
const COLOURS: Record<SlideKey, string[]> = {
  food: ["#2f7a48", "#43752f", "#24704f", "#557030", "#1f6a3f", "#3a7a3c"],
  apparel: ["#1f6a60", "#2a6a55", "#1b6166"],
};

const REST = { small: -8, big: -12 };
const HOLD = 2000;
const CHANGE = 1030;

export default function OfferSlider({
  section,
  next,
  children,
}: {
  section: OfferSection;
  /** Page to go on to after the last slide. */
  next: { href: string; label: string };
  /** The full list, which slides up over everything. */
  children: React.ReactNode;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const goRef = useRef<(dir: 1 | -1) => void>(() => {});
  const listOpenRef = useRef<() => void>(() => {});
  const restartRef = useRef<() => void>(() => {});
  const pauseRef = useRef<() => void>(() => {});
  const [shown, setShown] = useState(0);
  const [listOpen, setListOpen] = useState(false);
  const [explored, setExplored] = useState(false);
  const [choosing, setChoosing] = useState(false);
  /** The cart or the sides are open over the slides. */
  const busy = useCart().state.isOpen || choosing;

  const { items } = section;
  const colours = COLOURS[section.key];
  const router = useRouter();
  const nextHref = next.href;
  const count = items.length;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || count === 0) return;
    const one = <T extends HTMLElement>(name: string) => hero.querySelector<T>(`[data-el="${name}"]`)!;
    const all = (name: string) => [...hero.querySelectorAll<HTMLElement>(`[data-el="${name}"]`)];
    const bowl = (slide: number, size: Size) =>
      hero.querySelector<HTMLElement>(`[data-bowl="${slide}-${size}"]`)!;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stacked = window.matchMedia(
      "(max-width: 820px), (orientation: portrait) and (max-aspect-ratio: 100/115), (orientation: landscape) and (max-height: 500px)"
    );
    const listeners = new AbortController();
    const { signal } = listeners;
    const intros: Animation[] = [];
    let current = 0;
    let settle: (() => void) | null = null;
    let autoplay = 0;
    let changeTimers: number[] = [];
    let ready = false;
    let held = false;
    let finished = false;
    let stopped = false;

    const unit = () => one("frame").getBoundingClientRect().width / 1440;
    const colour = (i: number) => bowl(i, "big").dataset.colour!;
    const paint = (i: number) => {
      hero.style.setProperty("--c", colour(i));
      setShown(i);
    };

    const schedule = (wait: number) => {
      window.clearTimeout(autoplay);
      if (stopped || !ready || held || finished || reduced.matches || document.hidden) return;
      autoplay = window.setTimeout(() => go(1), wait);
    };

    function endIntro() {
      intros.splice(0).forEach((a) => a.cancel());
      hero!.removeAttribute("data-pre");
      ready = true;
    }

    function go(dir: 1 | -1) {
      if (finished) return;
      if (dir > 0 && current === count - 1) {
        stopAll();
        router.push(nextHref);
        return;
      }
      change((current + dir + count) % count, dir);
    }

    function stopAll() {
      settle?.();
      if (!ready || intros.length) endIntro();
      window.clearTimeout(autoplay);
      finished = true;
    }

    function openList() {
      stopAll();
      setListOpen(true);
    }

    function change(to: number, dir: 1 | -1) {
      if (to === current) {
        schedule(HOLD);
        return;
      }
      settle?.();
      if (!ready || intros.length) endIntro();
      const from = current;
      current = to;
      const layerA = one("bgA");
      const layerB = one("bgB");

      if (reduced.matches) {
        for (const size of ["small", "big"] as const) {
          bowl(from, size).removeAttribute("data-on");
          bowl(to, size).setAttribute("data-on", "");
        }
        layerA.style.setProperty("--bc", colour(to));
        paint(to);
        return;
      }

      const f = unit();
      const vh = window.innerHeight;
      const moves: Animation[] = [];

      for (const size of ["small", "big"] as const) {
        const old = bowl(from, size);
        const box = old.getBoundingClientRect();
        const out = dir > 0 ? -(box.bottom + 40) : vh - box.top + 40;
        const side = size === "small" ? -50 : 15;
        const tilt = size === "small" ? -8 : 10;
        moves.push(
          old.animate(
            sampled(0.28, (t) => {
              const p = t / 0.28;
              const q = p ** 1.5;
              return `translate(${side * q}px, ${out * q}px) rotate(${REST[size] + tilt * p}deg)`;
            }),
            { duration: 280, delay: size === "big" ? 15 : 0, fill: "both" }
          )
        );

        const next = bowl(to, size);
        next.setAttribute("data-on", "");
        const rest = next.getBoundingClientRect();
        const start = dir > 0 ? vh - rest.top + 10 : -(rest.bottom + 10);
        const drift = (size === "small" ? 53 : -25) * f;
        const lean = size === "small" ? 6 : -8;
        const ease = decay(7.5, 0.75);
        moves.push(
          next.animate(
            sampled(0.75, (t) => {
              const e = ease(t);
              return `translate(${drift * e}px, ${start * e}px) rotate(${REST[size] + lean * e}deg)`;
            }),
            { duration: 750, delay: size === "small" ? 120 : 150, fill: "both" }
          )
        );
      }

      layerB.style.setProperty("--bc", colour(to));
      moves.push(
        layerB.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 230,
          delay: 470,
          easing: "ease-in-out",
          fill: "both",
        })
      );

      let painted = false;
      const paintOnce = () => {
        if (painted) return;
        painted = true;
        paint(to);
      };
      settle = () => {
        settle = null;
        changeTimers.forEach((id) => window.clearTimeout(id));
        changeTimers = [];
        paintOnce();
        layerA.style.setProperty("--bc", colour(to));
        for (const size of ["small", "big"] as const) bowl(from, size).removeAttribute("data-on");
        moves.forEach((a) => a.cancel());
      };
      changeTimers = [
        window.setTimeout(paintOnce, 470),
        window.setTimeout(() => settle?.(), 930),
      ];
      schedule(CHANGE + HOLD);
    }
    goRef.current = go;
    listOpenRef.current = openList;
    pauseRef.current = stopAll;
    restartRef.current = () => {
      finished = false;
      held = false;
      schedule(HOLD);
    };

    function playIntro() {
      if (stopped || ready) return;
      if (reduced.matches) {
        endIntro();
        return;
      }
      const f = unit();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const add = (el: HTMLElement, frames: Keyframe[], delay: number, duration: number, easing = "linear") =>
        intros.push(el.animate(frames, { delay, duration, easing, fill: "both" }));
      const fade = (el: HTMLElement, delay: number, duration: number, y: number) =>
        add(
          el,
          [
            { opacity: 0, transform: `translateY(${y}px)` },
            { opacity: 1, transform: "none" },
          ],
          delay,
          duration,
          "cubic-bezier(.2,.75,.25,1)"
        );

      add(
        one("bloom"),
        [
          { opacity: 1, transform: "scale(1.06)" },
          { opacity: 0, transform: "scale(.86)" },
        ],
        0,
        260,
        "cubic-bezier(.3,.6,.3,1)"
      );
      add(one("logo"), [{ opacity: 0 }, { opacity: 1 }], 167, 300, "ease-out");
      all("nav").forEach((el, i) => fade(el, 233 + 67 * i, 350, 6));

      const glide = decay(5.5, 1);
      const word1 = one("word1");
      const word2 = one("word2");
      const from1 = -word1.getBoundingClientRect().right - 4;
      const from2 = vw - word2.getBoundingClientRect().left + 4;
      add(word1, sampled(1, (t) => `translateX(${from1 * glide(t)}px)`), 233, 1000);
      add(word2, sampled(1, (t) => `translateX(${from2 * glide(t)}px)`), 300, 1000);

      const slow = decay(4.6, 0.9);
      for (const size of ["small", "big"] as const) {
        const el = bowl(0, size);
        const y0 = vh - el.getBoundingClientRect().top + 10;
        const lag = (size === "small" ? 160 : 60) * f;
        const drift = (size === "small" ? 53 : -25) * f;
        const lean = size === "small" ? 6 : -8;
        add(
          el,
          sampled(0.9, (t) => {
            const s = slow(t);
            const y = (y0 - lag) * Math.exp(-14 * t) + lag * s;
            return `translate(${drift * s}px, ${y}px) rotate(${REST[size] + lean * s}deg)`;
          }),
          size === "small" ? 400 : 430,
          900
        );
      }

      fade(one("intro"), 567, 420, 8);
      fade(one("title"), 733, 420, 14);
      fade(one("spec"), 867, 420, 14);
      fade(one("price"), 933, 420, 14);
      fade(one("pills"), 967, 420, 14);
      fade(one("steps"), 1033, 420, 14);
      fade(one("next"), 1100, 420, 14);

      hero!.removeAttribute("data-pre");
      changeTimers.push(
        window.setTimeout(() => {
          endIntro();
          schedule(HOLD);
        }, 1600)
      );
    }

    // Start once the lettering and first two bowls can be drawn, or after 2.5 s regardless.
    const firstBowls = (["small", "big"] as const).map((size) =>
      bowl(0, size).querySelector("img")!.decode().catch(() => {})
    );
    const failsafe = window.setTimeout(playIntro, 2500);
    Promise.all([document.fonts.ready, ...firstBowls]).then(() => {
      window.clearTimeout(failsafe);
      playIntro();
    });

    document.addEventListener("visibilitychange", () => schedule(HOLD), { signal });

    // Dragging or swiping anywhere except on links and buttons.
    let drag: { x: number; y: number } | null = null;
    hero.addEventListener(
      "pointerdown",
      (event) => {
        if ((event.target as Element).closest("a, button")) return;
        drag = { x: event.clientX, y: event.clientY };
        window.clearTimeout(autoplay);
      },
      { signal }
    );
    window.addEventListener(
      "pointerup",
      (event) => {
        if (!drag) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        drag = null;
        const main = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        if (Math.abs(main) > 40) {
          setExplored(true);
          go(main < 0 ? 1 : -1);
        } else schedule(HOLD);
      },
      { signal }
    );
    window.addEventListener(
      "pointercancel",
      () => {
        if (!drag) return;
        drag = null;
        schedule(HOLD);
      },
      { signal }
    );

    let lastWheel = -Infinity;
    let lastStep = -Infinity;
    hero.addEventListener(
      "wheel",
      (event) => {
        if (stacked.matches || event.ctrlKey) return;
        event.preventDefault();
        const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        if (Math.abs(delta) < 6) return;
        const now = performance.now();
        const fresh = now - lastWheel > 380;
        lastWheel = now;
        if (!fresh && now - lastStep <= 520) return;
        lastStep = now;
        setExplored(true);
        go(delta > 0 ? 1 : -1);
      },
      { signal, passive: false }
    );

    // Hold the slide while someone is reading it or using the controls.
    const hold = (value: boolean) => () => {
      held = value;
      if (value) window.clearTimeout(autoplay);
      else schedule(HOLD);
    };
    for (const el of all("hold")) {
      el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && hold(true)(), { signal });
      el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && hold(false)(), { signal });
      el.addEventListener("focusin", (e) => (e.target as Element).matches(":focus-visible") && hold(true)(), { signal });
      el.addEventListener("focusout", hold(false), { signal });
    }

    return () => {
      stopped = true;
      listeners.abort();
      window.clearTimeout(autoplay);
      window.clearTimeout(failsafe);
      settle?.();
      changeTimers.forEach((id) => window.clearTimeout(id));
      intros.forEach((a) => a.cancel());
      // Leave the opening slide up so a remount starts clean.
      for (let i = 0; i < count; i++)
        for (const size of ["small", "big"] as const) bowl(i, size).toggleAttribute("data-on", i === 0);
      one("bgA").style.setProperty("--bc", colour(0));
      hero.style.setProperty("--c", colour(0));
    };
  }, [count, nextHref, router]);

  // Stay on this slide while the cart or the sides are open.
  useEffect(() => {
    if (!busy) return;
    const restart = restartRef;
    pauseRef.current();
    return () => restart.current();
  }, [busy]);

  function step(dir: 1 | -1) {
    setExplored(true);
    goRef.current(dir);
  }

  function closeList() {
    setListOpen(false);
    restartRef.current();
  }

  if (count === 0) {
    return (
      <main className={styles.empty}>
        <p>Our first look is on its way.</p>
        <Link href="/">Back to home</Link>
      </main>
    );
  }

  const place = Math.min(shown, count - 1);
  const shownItem = items[place];
  const first = colours[0];

  return (
    <>
    <main
      ref={heroRef}
      data-pre=""
      inert={listOpen || busy}
      className={`${styles.hero} ${wordFont.variable} ${uiFont.variable}`}
      style={{ "--c": first } as React.CSSProperties}
    >
      <div data-el="bgA" className={styles.bg} style={{ "--bc": first } as React.CSSProperties} />
      <div
        data-el="bgB"
        className={`${styles.bg} ${styles.bgB}`}
        style={{ "--bc": first } as React.CSSProperties}
      />

      <Link href="/" data-el="logo" className={styles.logo} aria-label="Nayo home" draggable={false}>
        <Image src="/Nayo_logo_nav.png" alt="" fill sizes="110px" loading="eager" className="object-contain" draggable={false} />
      </Link>

      <ExploreNav current={section.key} className={styles.links} onSeeAll={() => listOpenRef.current()} />

      <div className={styles.stage}>
        <div data-el="bloom" className={styles.bloom} />
        <div data-el="frame" className={styles.frame} aria-hidden="true">
          <div data-el="word1" className={`${styles.word} ${styles.word1}`}>
            <i>Nayo</i>
          </div>
          <div className={styles.prods}>
            {items.map((item, i) =>
              (["small", "big"] as const).map((size) => {
                const { src, cut } = look(item, size);
                const photo = (
                  <Image
                    src={src}
                    alt=""
                    fill
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="sync"
                    quality={90}
                    sizes={size === "big" ? "(max-width: 820px) 60vw, 40vw" : "(max-width: 820px) 45vw, 30vw"}
                    className={cut ? "object-contain" : "object-cover"}
                    draggable={false}
                  />
                );
                return (
                  <div
                    key={`${item.id}-${size}`}
                    data-bowl={`${i}-${size}`}
                    data-colour={colours[i % colours.length]}
                    data-on={i === 0 ? "" : undefined}
                    className={`${styles.bowl} ${styles[size]} ${cut ? styles.cut : ""}`}
                  >
                    {cut ? photo : <span className={styles.food}>{photo}</span>}
                  </div>
                );
              })
            )}
          </div>
          <div
            data-el="word2"
            className={`${styles.word} ${styles.word2} ${section.word.length > 5 ? styles.long : ""}`}
          >
            <i>{section.word}</i>
          </div>
        </div>
      </div>

      <div className={styles.lower}>
        <ExploreHint hidden={explored} className={styles.hint} />
        <p data-el="intro" className={styles.para}>
          {section.intro}
        </p>

        <div data-el="hold" className={styles.info}>
          <h1 data-el="title" className={`${styles.name} ${shownItem.name.length > 24 ? styles.nameLong : ""}`}>
            <span key={shownItem.id} className={styles.swap}>{shownItem.name}</span>
          </h1>
          <p data-el="spec" className={styles.spec}>
            <span key={shownItem.id} className={styles.swap}>{shownItem.description}</span>
          </p>
          <div data-el="pills" className={styles.pills}>
            {shownItem.badge && <span className={styles.pill}>{shownItem.badge}</span>}
            <AddToCart
              key={shownItem.id}
              product={shownItem.shopItem ?? shownItem}
              preset={shownItem.preset}
              className={styles.add}
              onChoosing={setChoosing}
            />
          </div>
        </div>

        <div data-el="hold" className={styles.buy}>
          <span data-el="price" className={styles.price}>${shownItem.price.toFixed(2)}</span>
          <div data-el="steps" className={styles.step}>
            <button type="button" className={styles.sb} aria-label="Previous item" onClick={() => step(-1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </button>
            <span className={styles.qty} aria-label={`${section.label}: ${place + 1} of ${count}`}>
              {place + 1}/{count}
            </span>
            <button type="button" className={styles.sb} aria-label="Next item" onClick={() => step(1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </button>
          </div>
          <Link data-el="next" href={next.href} className={styles.cta} draggable={false}>
            {next.label}
          </Link>
        </div>
      </div>
      <noscript>
        <style>{`main[data-pre] *{opacity:1!important}`}</style>
      </noscript>
    </main>
    <ListSheet open={listOpen} onClose={closeList}>{children}</ListSheet>
    </>
  );
}
