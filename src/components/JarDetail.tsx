"use client";

import Link from "next/link";
import { cubicBezier, easeInOut, motion, stagger, transform, useAnimate, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { detailCopy, type Jar, type Language } from "@/data/jars";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import { LanguageSwitch, useShowcaseLanguage } from "./ShowcaseLanguage";

const easeOut = [0.22, 1, 0.36, 1] as const;
const centeredAt = 0.8;
const scrollSpring = { stiffness: 120, damping: 22, mass: 0.9, restDelta: 0.0004, restSpeed: 0.004 };
const liftAt = transform([0, centeredAt], [0, 1], { ease: cubicBezier(0.3, 0.15, 0.65, 1) });
const swayAt = transform([0, 0.43, centeredAt], [-4, 1.1, 0], { ease: easeInOut });
const tiltAt = transform([0, 0.43, centeredAt], [-4, 14, 7], { ease: easeInOut });

function formatWeight(grams: number, language: Language) {
  if (grams < 1000) return `${grams} g`;
  const kilograms = new Intl.NumberFormat(language).format(grams / 1000);
  return `${kilograms} kg`;
}

export default function JarDetail({ jar }: { jar: Jar }) {
  const [language, setLanguage] = useShowcaseLanguage();
  const [scope, animate] = useAnimate<HTMLElement>();
  const scene = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPreference();
  const copy = detailCopy[language];
  const titleLines = jar.displayTitleLines[language];
  const titleSize = Math.min(11.5, 134 / Math.max(...titleLines.map((line) => line.length)));
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, scrollSpring);

  const pose = useTransform(progress, (position) => {
    const remainingLift = 1 - liftAt(position);
    return `translate3d(${swayAt(position)}vw, ${28 * remainingLift}svh, 0) rotate(${tiltAt(position)}deg) scale(${1 + 0.13 * remainingLift})`;
  });
  const turns = useTransform(progress, liftAt);
  const titleOpacity = useTransform(progress, [0.45, 1], [1, 0.65]);

  useLayoutEffect(() => {
    if (reduced) return;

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
        <div
          className="jar-detail-scene"
          ref={scene}
          style={{ "--jar-paper": jar.label.paper, "--title-size": `${titleSize}vw` } as CSSProperties}
        >
          <div className="jar-detail-stage">
            <header className="jar-detail-bar">
              <Link className="jar-detail-back" href="/">
                <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
                {copy.back}
              </Link>
              <span className="jar-detail-brand">sunjar_showcase</span>
              <LanguageSwitch language={language} onLanguage={setLanguage} />
            </header>

            <motion.div
              className="jar-detail-heading"
              style={reduced ? undefined : { opacity: titleOpacity }}
            >
              <h1 id="product-title" data-stage-entry>
                <span className="sr-only">{jar.name[language]}</span>
                <span aria-hidden="true">{titleLines[0]}</span>
                <span aria-hidden="true">{titleLines[1]}</span>
              </h1>
            </motion.div>

            <div className="jar-detail-jar-anchor">
              <motion.figure className="jar-detail-pose" style={reduced ? undefined : { transform: pose }}>
                <div className="jar-detail-product" role="img" aria-label={jar.name[language]} data-jar-entry>
                  <JarArtwork jar={jar} turns={reduced ? undefined : turns} singleTurn eager prominent />
                </div>
              </motion.figure>
            </div>

            <p className="jar-detail-caption jar-detail-category" data-stage-entry>{jar.categoryLabel[language]}</p>
            <p className="jar-detail-caption jar-detail-origin" data-stage-entry>{jar.originLabel[language]}</p>
            <a href="#jar-details" className="jar-detail-discover">
              <span className="max-md:sr-only">{copy.details}</span>
              <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>

        <section className="jar-detail-editorial" id="jar-details" aria-labelledby="jar-details-title">
          <h2 id="jar-details-title" className="sr-only">{copy.details}</h2>
          <div className="jar-detail-tasting">
            <span className="jar-detail-divider" aria-hidden="true" />
            <p className="jar-detail-description">{jar.description[language]}</p>
            <p className="jar-detail-ingredients"><strong>{copy.ingredients}.</strong> {jar.ingredients[language]}</p>
            <div className="jar-detail-allergens">
              {jar.allergens.contains && <p><strong>{copy.contains}.</strong> {jar.allergens.contains[language]}</p>}
              <p><strong>{copy.mayContain}.</strong> {jar.allergens.mayContain[language]}</p>
            </div>
            <p className="jar-detail-provenance">{jar.origin[language]}</p>
            <span className="jar-detail-divider" aria-hidden="true" />
          </div>

          <div className="jar-detail-specs">
            <section>
              <h3>{copy.usefulTips}</h3>
              <p>{jar.usefulTips[language]} {jar.storage.handling[language]}</p>
            </section>
            <section>
              <h3>{copy.weights}</h3>
              <ul className="jar-detail-weights">
                {jar.weights.map((grams) => <li key={grams}>{formatWeight(grams, language)}</li>)}
              </ul>
            </section>
            <section>
              <h3>{copy.storage}</h3>
              <p>{jar.storage.shelfLifeMonths} {copy.months}</p>
            </section>
          </div>

          <footer className="jar-detail-footer">
            <Link className="jar-detail-back" href="/">
              <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
              {copy.back}
            </Link>
          </footer>
        </section>
      </article>
    </main>
  );
}
