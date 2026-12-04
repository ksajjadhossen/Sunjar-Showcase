"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import type { DisplayJar, Language } from "@/data/floatingJars";
import HudOverlay from "./HudOverlay";

type JarPose = {
  distance: number;
  x: number;
  y: number;
  phoneX: number;
  phoneY: number;
  scale: number;
  turn: number;
  opacity: number;
};

const poses: readonly JarPose[] = [
  { distance: -1.3, x: 42, y: 108, phoneX: 27, phoneY: 101, scale: 1.35, turn: 17, opacity: 0 },
  { distance: -0.94, x: 48, y: 93, phoneX: 34, phoneY: 92, scale: 1.22, turn: 13, opacity: 0 },
  { distance: -0.52, x: 54, y: 76, phoneX: 44, phoneY: 76, scale: 1.12, turn: 4, opacity: 0.72 },
  { distance: 0, x: 60, y: 53, phoneX: 55, phoneY: 61, scale: 1, turn: -9, opacity: 1 },
  { distance: 1, x: 84, y: 34, phoneX: 83, phoneY: 44, scale: 0.51, turn: 15, opacity: 0.88 },
  { distance: 2, x: 90, y: 69, phoneX: 88, phoneY: 76, scale: 0.37, turn: -17, opacity: 0.83 },
  { distance: 3, x: 73, y: 81, phoneX: 20, phoneY: 72, scale: 0.25, turn: 19, opacity: 0.46 },
  { distance: 3.65, x: 73, y: 87, phoneX: 13, phoneY: 74, scale: 0.16, turn: 28, opacity: 0 },
];

const modulo = (value: number, count: number) => ((value % count) + count) % count;

function getPose(distance: number): JarPose {
  const end = poses.findIndex((pose) => distance <= pose.distance);
  if (end === 0) return poses[0];
  if (end === -1) return poses[poses.length - 1];

  const from = poses[end - 1];
  const to = poses[end];
  const fraction = (distance - from.distance) / (to.distance - from.distance);
  const between = (a: number, b: number) => a + (b - a) * fraction;

  return {
    distance,
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    phoneX: between(from.phoneX, to.phoneX),
    phoneY: between(from.phoneY, to.phoneY),
    scale: between(from.scale, to.scale),
    turn: between(from.turn, to.turn),
    opacity: between(from.opacity, to.opacity),
  };
}

function JarLayer({ jar, index, count, progress, reduced }: {
  jar: DisplayJar;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  // A jar crosses the wrap point while fully transparent at both ends of the path.
  const pose = useTransform(progress, (value) => {
    const distance = count === 1 ? 0 : modulo(index - value + 1.3, count) - 1.3;
    return getPose(distance);
  });

  const transform = useTransform(pose, ({ x, y, phoneX, phoneY, scale, turn }) => {
    const left = `calc(${x} * var(--wide-x) + ${phoneX} * var(--phone-x))`;
    const top = `calc(${y} * var(--wide-y) + ${phoneY} * var(--phone-y) + var(--jar-offset-y))`;
    const rotation = reduced ? 0 : turn;
    return `translate3d(${left}, ${top}, 0) translate(-50%, -50%) scale(${scale}) perspective(850px) rotateZ(${rotation}deg) rotateY(${rotation * -0.55}deg)`;
  });
  const opacity = useTransform(pose, (value) => value.opacity);
  const zIndex = useTransform(pose, (value) => Math.round((4 - value.distance) * 100));
  const colors = {
    "--label-paper": jar.paper,
    "--label-accent": jar.accent,
    "--label-ink": jar.ink,
    "--float-delay": `${-(index * 1.47)}s`,
  } as CSSProperties;

  return (
    <motion.div className="jar-layer" data-jar={jar.id} style={{ transform, opacity, zIndex }}>
      <div className="jar-float" style={colors}>
        <Image
          src={jar.src}
          className="jar-cutout object-contain"
          fill
          unoptimized
          loading={index <= 3 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          draggable={false}
          alt=""
        />
        <div className="jar-label">
          <span className="jar-label-brand">AGRUMEA <em>Farm</em></span>
          <strong>{jar.title[0]}{jar.title[1] && <span>{jar.title[1]}</span>}</strong>
          <small>{jar.labelDetail}</small>
        </div>
      </div>
    </motion.div>
  );
}

const forwardKeys = ["ArrowDown", "ArrowRight", "PageDown"];
const backwardKeys = ["ArrowUp", "ArrowLeft", "PageUp"];
const pixelsPerJar = 220;

export default function FloatingJarStage({ jars }: { jars: readonly [DisplayJar, ...DisplayJar[]] }) {
  const [language, setLanguage] = useState<Language>("en");
  const [active, setActive] = useState(0);
  const target = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number; axis: "x" | "y" | null }>(null);
  const reduced = useReducedMotion() ?? false;
  const progress = useSpring(0, { stiffness: 94, damping: 21, mass: 0.55 });
  const jar = jars[active];
  const count = jars.length;

  const moveTo = useCallback((position: number) => {
    target.current = position;
    if (reduced) progress.jump(Math.round(position));
    else progress.set(position);
  }, [progress, reduced]);

  const step = useCallback((direction: number) => {
    moveTo(Math.round(target.current) + direction);
  }, [moveTo]);

  useMotionValueEvent(progress, "change", (value) => {
    const index = modulo(Math.round(value), count);
    setActive((current) => current === index ? current : index);
  });

  useEffect(() => {
    function menuIsOpen() {
      return document.querySelector("#site-navigation[open]") !== null;
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || menuIsOpen()) return;
      event.preventDefault();
      const dominant = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const multiplier = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      moveTo(target.current + dominant * multiplier / pixelsPerJar);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (menuIsOpen() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [contenteditable]")) return;

      const direction = forwardKeys.includes(event.key) ? 1 : backwardKeys.includes(event.key) ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      step(direction);
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [moveTo, step]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;

    const dx = current.x - event.clientX;
    const dy = current.y - event.clientY;
    if (!current.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
      current.axis = Math.abs(dy) >= Math.abs(dx) ? "y" : "x";
    }

    current.x = event.clientX;
    current.y = event.clientY;
    moveTo(target.current + (current.axis === "y" ? dy : dx) / pixelsPerJar);
  }

  function selectJar(index: number) {
    const nearest = Math.round(target.current);
    const distance = modulo(index - nearest, count);
    moveTo(nearest + (distance > count / 2 ? distance - count : distance));
  }

  function changeLanguage(next: Language) {
    document.documentElement.lang = next;
    setLanguage(next);
  }

  const italian = language === "it";

  return (
    <div className="showcase">
      <main className="floating-stage" aria-labelledby="showcase-title">
        <h1 className="sr-only" id="showcase-title">{italian ? "Agrumea Farm, la dispensa siciliana" : "Agrumea Farm, the Sicilian pantry"}</h1>
        <div
          className="stage-surface"
          aria-hidden="true"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onLostPointerCapture={() => { drag.current = null; }}
        >
          <div className="wine-shape" />
          <div className="wine-halo" />
          <div className="jar-field">
            {jars.map((item, index) => <JarLayer key={item.id} jar={item} index={index} count={count} progress={progress} reduced={reduced} />)}
          </div>
        </div>

        <div className="stage-copy">
          <p className="pantry-kicker">{italian ? "La dispensa siciliana" : "The Sicilian pantry"}</p>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              className="current-jar"
              key={jar.id}
              initial={{ opacity: 0, y: reduced ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -7 }}
              transition={{ duration: reduced ? 0 : 0.28 }}
            >
              <h2 lang="it">{jar.title[0]}{jar.title[1] && <em>{jar.title[1]}</em>}</h2>
              <p className="product-name">{jar.name[language]}</p>
              <p className="product-notes">{jar.notes[language]}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="sr-only" role="status">{jar.name[language]} ({active + 1}/{count})</p>
      </main>

      <HudOverlay jars={jars} active={active} language={language} onLanguage={changeLanguage} onStep={step} onSelect={selectJar} />
    </div>
  );
}

