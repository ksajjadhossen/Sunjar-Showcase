"use client";

import { cubicBezier, easeInOut, motion, stagger, transform, useAnimate, useScroll, useSpring, useTransform } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import type { Jar } from "@/data/jars";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import JarDetailEditorial from "./JarDetailEditorial";
import JarDetailHero, { tuckedOffset, tuckedScale } from "./JarDetailHero";
import { readJarPose, useJarTransition } from "./JarTransition";
import { useShowcaseLanguage } from "./ShowcaseLanguage";

const easeOut = [0.22, 1, 0.36, 1] as const;
const centeredAt = 0.8;
const scrollSpring = { stiffness: 120, damping: 22, mass: 0.9, restDelta: 0.0004, restSpeed: 0.004 };
const liftAt = transform([0, centeredAt], [0, 1], { ease: cubicBezier(0.3, 0.15, 0.65, 1) });
const swayAt = transform([0, 0.43, centeredAt], [0, 1.1, 0], { ease: easeInOut });
const tiltAt = transform([0, 0.43, centeredAt], [0, 14, 7], { ease: easeInOut });

export default function JarDetail({ jar }: { jar: Jar }) {
  const [language, setLanguage] = useShowcaseLanguage();
  const [scope, animate] = useAnimate<HTMLElement>();
  const scene = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const editorial = useRef<HTMLElement>(null);
  const reduced = useReducedMotionPreference();
  const { activeSlug, returning, back, registerDetail, markReady } = useJarTransition();
  const inFlight = activeSlug === jar.slug;
  const arrivedByFlight = useRef(inFlight);
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, scrollSpring);

  const pose = useTransform(progress, (position) => {
    const remainingLift = 1 - liftAt(position);
    return `translate3d(${swayAt(position)}vw, ${tuckedOffset * remainingLift}svh, 0) rotate(${tiltAt(position)}deg) scale(${1 + (tuckedScale - 1) * remainingLift})`;
  });
  const turns = useTransform(progress, liftAt);
  const titleOpacity = useTransform(progress, [0.45, 1], [1, 0.65]);

  useLayoutEffect(() => registerDetail(jar, () => {
    const stage = scene.current?.firstElementChild?.getBoundingClientRect();
    if (!stage || !artwork.current || !figure.current) return null;
    const source = readJarPose(artwork.current, reduced ? 0 : turns.get(), figure.current);
    if (!source) return null;

    const height = window.innerHeight;
    const visible = stage.bottom > 0 && artwork.current.getBoundingClientRect().bottom > 0;
    return {
      source: visible ? source : { ...source, y: height + source.width, angle: 0, turns: 0, opacity: reduced ? 0 : 1 },
      stageTop: stage.top,
      editorialTop: editorial.current?.getBoundingClientRect().top ?? Infinity,
      titleOpacity: reduced ? 1 : titleOpacity.get(),
      width: stage.width,
      height,
    };
  }), [jar, reduced, registerDetail, titleOpacity, turns]);

  const handleBack = (event: { preventDefault: () => void }) => {
    if (back()) event.preventDefault();
  };

  useLayoutEffect(() => {
    if (!inFlight) return;
    const photo = artwork.current?.querySelector("img");
    let cancelled = false;
    let frame = 0;
    void (async () => {
      // Let the decoded destination photo paint beneath the overlay before handing off.
      await photo?.decode().catch(() => undefined);
      if (!cancelled) frame = requestAnimationFrame(() => markReady(jar.slug));
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [inFlight, jar.slug, markReady]);

  useLayoutEffect(() => {
    if (!inFlight && !returning && arrivedByFlight.current) {
      scene.current?.querySelector<HTMLElement>("#product-title")?.focus({ preventScroll: true });
    }
  }, [inFlight, returning]);

  useLayoutEffect(() => {
    if (reduced || arrivedByFlight.current) return;

    const product = animate("[data-jar-entry]", {
      opacity: [0, 1],
      transform: ["translate3d(0, 30px, 0) scale(.96)", "translate3d(0, 0, 0) scale(1)"],
    }, { duration: 1.25, ease: easeOut });
    const editorial = animate("[data-stage-entry]", {
      opacity: [0, 1],
      transform: ["translateY(13px)", "translateY(0)"],
    }, { delay: stagger(0.07), duration: 0.75, ease: easeOut });

    return () => {
      product.cancel();
      editorial.cancel();
    };
  }, [animate, reduced]);

  return (
    <main className="jar-detail" ref={scope} lang={language}>
      <article aria-labelledby="product-title">
        <div className="jar-detail-scene" ref={scene}>
          <JarDetailHero jar={jar} language={language} onLanguage={setLanguage} titleOpacity={reduced ? undefined : titleOpacity} onBack={handleBack}>
            <div className="jar-detail-jar-anchor">
              <motion.figure className="jar-detail-pose" ref={figure} style={reduced ? undefined : { transform: pose }}>
                <div className="jar-detail-product" role="img" aria-label={jar.name[language]} ref={artwork} data-jar-entry>
                  <JarArtwork jar={jar} turns={reduced ? undefined : turns} singleTurn eager prominent />
                </div>
              </motion.figure>
            </div>
          </JarDetailHero>
        </div>

        <JarDetailEditorial jar={jar} language={language} sectionRef={editorial} onBack={handleBack} />
      </article>
    </main>
  );
}
