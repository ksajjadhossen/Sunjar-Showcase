"use client";

import { animate, cubicBezier, motion, transform, useMotionValue, useTransform } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import JarDetailEditorial from "./JarDetailEditorial";
import JarDetailHero from "./JarDetailHero";
import type { JarSourcePose, ReturnFlight } from "./JarTransition";
import { useShowcaseLanguage } from "./ShowcaseLanguage";

const riseEndsAt = 0.28;
const spinEndsAt = 0.93;
const duration = 1.85;
const rise = transform([0, riseEndsAt], [0, 1], { ease: cubicBezier(0.25, 0.1, 0.24, 1) });
const travel = transform([riseEndsAt, 1], [0, 1], { ease: cubicBezier(0.34, 0, 0.36, 1) });
const blend = cubicBezier(0.42, 0, 0.45, 1);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export default function JarReturnFlight({ flight, destination, onLanded }: {
  flight: ReturnFlight;
  destination: JarSourcePose | null;
  onLanded: (flight: ReturnFlight) => void;
}) {
  const { jar, detail } = flight;
  const { source, height, width } = detail;
  const [language, setLanguage] = useShowcaseLanguage();
  const reduced = useReducedMotionPreference();
  const time = useMotionValue(0);
  const target = useMotionValue(destination);
  const ready = destination !== null;
  const completed = useRef(false);
  const backdrop = useTransform(time, [riseEndsAt, 0.87], [1, 0], { ease: blend });
  const turns = useTransform(time, [riseEndsAt, spinEndsAt, 1], [source.turns, source.turns - 1, Math.round(source.turns) - 1], { ease: blend });
  const opacity = useTransform(() => {
    const t = time.get();
    return mix(mix(source.opacity, 1, rise(t)), target.get()?.opacity ?? 1, travel(t));
  });
  const pose = useTransform(() => {
    const end = target.get() ?? source;
    const t = time.get();
    const lift = rise(t);
    const returnToStage = travel(t);
    const crestY = Math.min(source.y - height * 0.045, height * 0.425);
    const x = mix(source.x, end.x, returnToStage);
    const y = mix(mix(source.y, crestY, lift), end.y, returnToStage);
    const angle = mix(mix(source.angle, -6, lift), end.angle, returnToStage);
    const scale = mix(mix(source.width, source.width * 1.09, lift), end.width, returnToStage) / source.width;
    return `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`;
  });

  useLayoutEffect(() => { target.set(destination); }, [destination, target]);

  useLayoutEffect(() => {
    if (completed.current || (reduced && !ready)) return;
    if (reduced) {
      completed.current = true;
      onLanded(flight);
      return;
    }

    // On a slow return, hold the lifted jar over the detail page until the real stage has painted.
    const end = ready ? 1 : riseEndsAt;
    const animation = animate(time, end, {
      duration: duration * Math.max(0, end - time.get()),
      ease: "linear",
      onComplete: () => {
        if (ready) {
          completed.current = true;
          onLanded(flight);
        }
      },
    });
    return () => animation.stop();
  }, [flight, onLanded, ready, reduced, time]);

  return (
    <div className="jar-transition jar-transition-return" data-direction="return" aria-hidden="true" inert>
      <motion.div className="jar-transition-backdrop" style={{ opacity: reduced ? 1 : backdrop }}>
        <div style={{ width, transform: `translateY(${detail.stageTop}px)` }}>
          <JarDetailHero jar={jar} language={language} onLanguage={setLanguage} titleOpacity={detail.titleOpacity} preview>{null}</JarDetailHero>
        </div>
        {detail.editorialTop < height && (
          <div className="jar-transition-editorial" style={{ width, transform: `translateY(${detail.editorialTop}px)` }}>
            <JarDetailEditorial jar={jar} language={language} preview />
          </div>
        )}
      </motion.div>
      <motion.div className="jar-transition-artwork" style={{ width: source.width, transform: pose, opacity }}>
        <div className="jar-detail-product">
          <JarArtwork jar={jar} turns={reduced ? undefined : turns} eager prominent />
        </div>
      </motion.div>
    </div>
  );
}
