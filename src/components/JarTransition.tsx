"use client";

import { animate, cubicBezier, motion, transform, useMotionValue, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Jar } from "@/data/jars";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import JarDetailHero, { tuckedOffset, tuckedScale } from "./JarDetailHero";
import { useShowcaseLanguage } from "./ShowcaseLanguage";

export type JarSourcePose = {
  x: number;
  y: number;
  width: number;
  angle: number;
  turns: number;
  opacity: number;
};

type Flight = { jar: Jar; source: JarSourcePose };
type PendingFlight = { flight: Flight; covered: boolean; landed: boolean; ready: boolean };
type Transition = {
  activeSlug: string | null;
  start: (jar: Jar, source: JarSourcePose) => void;
  markReady: (slug: string) => void;
};

const JarTransitionContext = createContext<Transition | null>(null);
const coverAt = 0.24;
const spinEndsAt = 0.72;
const flightDuration = 1.85;
const rise = transform([0, spinEndsAt], [0, 1], { ease: cubicBezier(0.25, 0.54, 0.38, 1) });
const settle = transform([spinEndsAt, 1], [0, 1], { ease: cubicBezier(0.25, 0.1, 0.24, 1) });

function mix(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

function JarFlight({ flight, onCovered, onLanded }: {
  flight: Flight;
  onCovered: (flight: Flight) => void;
  onLanded: (flight: Flight) => void;
}) {
  const { jar, source } = flight;
  const [language, setLanguage] = useShowcaseLanguage();
  const reduced = useReducedMotionPreference();
  const anchor = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const time = useMotionValue(0);
  const target = useMotionValue({ x: source.x, y: source.y, width: source.width, tuck: 0 });
  const backdrop = useTransform(time, [0, coverAt], [0, 1], { ease: cubicBezier(0.25, 0, 0.25, 1) });
  const opacity = useTransform(time, [0, coverAt], [source.opacity, 1]);
  // If the click interrupts a hover or drag, start at its visible angle. The landing then aligns the front print.
  const turns = useTransform(time, [0, spinEndsAt, 1], [source.turns, source.turns + 1, Math.round(source.turns) + 1], {
    ease: [cubicBezier(0.42, 0, 0.45, 1), cubicBezier(0.25, 0.1, 0.24, 1)],
  });
  const pose = useTransform(() => {
    const end = target.get();
    const t = time.get();
    const lift = rise(t);
    const landing = settle(t);
    const crestY = end.y - end.tuck * 0.16;
    const width = reduced ? end.width : mix(mix(source.width, end.width * 1.07, lift), end.width * tuckedScale, landing);
    const x = reduced ? end.x : mix(source.x, end.x, lift);
    const y = reduced ? end.y : mix(mix(source.y, crestY, lift), end.y + end.tuck, landing);
    const angle = reduced ? 0 : mix(mix(source.angle, -6, lift), 0, landing);
    return `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${width / source.width})`;
  });

  useLayoutEffect(() => {
    const anchorNode = anchor.current;
    const figureNode = figure.current;
    if (!anchorNode || !figureNode) return;

    const measure = () => {
      const bounds = anchorNode.getBoundingClientRect();
      const box = figureNode.getBoundingClientRect();
      target.set({ x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, tuck: bounds.height * tuckedOffset / 100 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(anchorNode);
    observer.observe(figureNode);
    return () => observer.disconnect();
  }, [target, reduced]);

  useLayoutEffect(() => {
    if (reduced) {
      time.jump(1);
      onCovered(flight);
      onLanded(flight);
      return;
    }

    const animation = animate(time, 1, {
      duration: flightDuration * (1 - time.get()),
      ease: "linear",
      onUpdate: (value) => { if (value >= coverAt) onCovered(flight); },
      onComplete: () => onLanded(flight),
    });
    return () => animation.stop();
  }, [flight, onCovered, onLanded, reduced, time]);

  return (
    <div className="jar-transition" aria-hidden="true" inert>
      <motion.div className="jar-transition-backdrop" style={{ opacity: reduced ? 1 : backdrop }}>
        <JarDetailHero jar={jar} language={language} onLanguage={setLanguage} preview>
          <div className="jar-detail-jar-anchor" ref={anchor}>
            <div className="jar-detail-pose" ref={figure} />
          </div>
        </JarDetailHero>
      </motion.div>
      <motion.div className="jar-transition-artwork" style={{ width: source.width, transform: pose, opacity: reduced ? 1 : opacity }}>
        <div className="jar-detail-product">
          <JarArtwork jar={jar} turns={reduced ? undefined : turns} eager prominent />
        </div>
      </motion.div>
    </div>
  );
}

export default function JarTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [flight, setFlight] = useState<Flight | null>(null);
  const pending = useRef<PendingFlight | null>(null);

  const start = useCallback((jar: Jar, source: JarSourcePose) => {
    if (pending.current) return;
    const next = { jar, source };
    pending.current = { flight: next, covered: false, landed: false, ready: false };
    setFlight(next);
  }, []);

  const finishIfReady = useCallback((entry: PendingFlight) => {
    if (pending.current !== entry || !entry.landed || !entry.ready) return;
    pending.current = null;
    setFlight(null);
  }, []);

  const cover = useCallback((next: Flight) => {
    const entry = pending.current;
    if (entry?.flight !== next || entry.covered) return;
    entry.covered = true;
    router.push(`/jar/${next.jar.slug}`, { scroll: false });
  }, [router]);

  const land = useCallback((next: Flight) => {
    const entry = pending.current;
    if (entry?.flight !== next) return;
    entry.landed = true;
    finishIfReady(entry);
  }, [finishIfReady]);

  const markReady = useCallback((slug: string) => {
    const entry = pending.current;
    if (!entry || entry.flight.jar.slug !== slug) return;
    entry.ready = true;
    finishIfReady(entry);
  }, [finishIfReady]);

  useLayoutEffect(() => {
    if (!flight) return;
    const stopScroll = (event: Event) => {
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
    };
    const stopScrollKeys = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) stopScroll(event);
    };
    const cancel = () => {
      pending.current = null;
      setFlight(null);
    };
    window.addEventListener("wheel", stopScroll, { capture: true, passive: false });
    window.addEventListener("touchmove", stopScroll, { capture: true, passive: false });
    window.addEventListener("keydown", stopScrollKeys, true);
    window.addEventListener("popstate", cancel);
    return () => {
      window.removeEventListener("wheel", stopScroll, true);
      window.removeEventListener("touchmove", stopScroll, true);
      window.removeEventListener("keydown", stopScrollKeys, true);
      window.removeEventListener("popstate", cancel);
    };
  }, [flight]);

  const activeSlug = flight?.jar.slug ?? null;
  const context = useMemo(() => ({ activeSlug, start, markReady }), [activeSlug, start, markReady]);

  return (
    <JarTransitionContext.Provider value={context}>
      <div inert={flight !== null}>{children}</div>
      {flight && <JarFlight flight={flight} onCovered={cover} onLanded={land} />}
    </JarTransitionContext.Provider>
  );
}

export function useJarTransition() {
  const transition = useContext(JarTransitionContext);
  if (!transition) throw new Error("Jar transitions require the root JarTransition provider.");
  return transition;
}
