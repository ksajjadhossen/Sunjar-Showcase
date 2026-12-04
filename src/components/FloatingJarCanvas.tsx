"use client";

import Image from "next/image";
import { motion, motionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Jar, Language } from "@/data/jars";
import MinimalHud from "./MinimalHud";

type Pose = {
  distance: number;
  x: number;
  y: number;
  phoneX: number;
  phoneY: number;
  size: number;
  tilt: number;
  opacity: number;
};

const path: readonly Pose[] = [
  { distance: -2.35, x: -21, y: 63, phoneX: -33, phoneY: 51, size: 0.72, tilt: 37, opacity: 0 },
  { distance: -1.8, x: -12, y: 55, phoneX: -20, phoneY: 43, size: 0.74, tilt: 32, opacity: 0.84 },
  { distance: -1, x: 19, y: 41, phoneX: 13, phoneY: 37, size: 0.8, tilt: 25, opacity: 1 },
  { distance: 0, x: 49, y: 56, phoneX: 50, phoneY: 53, size: 1, tilt: 0, opacity: 1 },
  { distance: 1, x: 80, y: 62, phoneX: 89, phoneY: 65, size: 0.79, tilt: 0, opacity: 1 },
  { distance: 2, x: 106, y: 66, phoneX: 120, phoneY: 70, size: 0.72, tilt: 26, opacity: 0.92 },
  { distance: 2.65, x: 128, y: 60, phoneX: 146, phoneY: 69, size: 0.65, tilt: 32, opacity: 0 },
];

const wrapStart = path[0].distance;
const travelPerJar = 225;
const travelPerLabel = 290;
const modulus = (value: number, length: number) => ((value % length) + length) % length;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function samplePose(distance: number): Pose {
  const right = path.findIndex((point) => point.distance >= distance);
  if (right === 0) return path[0];
  if (right < 0) return path[path.length - 1];

  const from = path[right - 1];
  const to = path[right];
  const before = path[Math.max(0, right - 2)];
  const after = path[Math.min(right + 1, path.length - 1)];
  const interval = to.distance - from.distance;
  const amount = (distance - from.distance) / interval;
  const squared = amount * amount;
  const cubed = squared * amount;
  const between = (a: number, b: number) => a + (b - a) * amount;
  const curve = (key: "x" | "y" | "phoneX" | "phoneY" | "size" | "tilt") => {
    const startSlope = (to[key] - before[key]) / (to.distance - before.distance);
    const endSlope = (after[key] - from[key]) / (after.distance - from.distance);
    return from[key] + (to[key] - from[key]) * (3 * squared - 2 * cubed)
      + interval * (startSlope * (cubed - 2 * squared + amount) + endSlope * (cubed - squared));
  };

  return {
    distance,
    x: curve("x"),
    y: curve("y"),
    phoneX: curve("phoneX"),
    phoneY: curve("phoneY"),
    size: curve("size"),
    tilt: curve("tilt"),
    opacity: between(from.opacity, to.opacity),
  };
}

type JarLayerProps = {
  jar: Jar;
  index: number;
  count: number;
  progress: MotionValue<number>;
  labelOffset: MotionValue<number>;
  reduced: boolean;
  language: Language;
  onPick: (keyboard: boolean) => void;
};

function JarLayer({ jar, index, count, progress, labelOffset, reduced, language, onPick }: JarLayerProps) {
  const pose = useTransform(progress, (position) => {
    if (count === 1) return samplePose(0);

    // The queue wraps while the jar is transparent at either end of the track.
    const start = Math.max(wrapStart, -count / 2);
    const distance = modulus(index - position - start, count) + start;
    const point = samplePose(distance);
    const edgeFade = clamp(Math.min(distance - start, count + start - distance) / 0.55, 0, 1);
    return { ...point, opacity: point.opacity * edgeFade };
  });

  const transform = useTransform(pose, ({ x, y, phoneX, phoneY, size, tilt }) => {
    const left = `calc(${x} * var(--wide-x) + ${phoneX} * var(--phone-x))`;
    const top = `calc(${y} * var(--wide-y) + ${phoneY} * var(--phone-y))`;
    return `translate3d(${left}, ${top}, 0) translate(-50%, -50%) rotate(${tilt}deg) scale(${size})`;
  });
  const opacity = useTransform(pose, (point) => point.opacity);
  const visibility = useTransform(pose, (point) => point.opacity > 0.001 ? "visible" : "hidden");
  const zIndex = useTransform(pose, (point) => 20 - Math.floor(Math.abs(point.distance) * 2));

  const labelSpring = useSpring(labelOffset, { stiffness: 240, damping: 27, mass: 0.58 });
  const printTransform = useTransform(() => {
    const hand = reduced ? labelOffset.get() : labelSpring.get();
    const scroll = -Math.sin(pose.get().distance * Math.PI) * 0.15;
    // The strip contains two identical prints, so shifting it by half its width tiles seamlessly.
    const shift = modulus(0.277 + hand + scroll, 1) * -50;
    return `translate3d(${shift}%, 0, 0)`;
  });

  const bandStyle = {
    "--paper": jar.paper,
    "--ink-on-paper": jar.ink,
  } as CSSProperties;

  return (
    <motion.div className="jar-layer" data-jar={jar.id} style={{ transform, opacity, visibility, zIndex }}>
      <div className="jar-suspension" style={{ "--float-phase": `${-index * 1.19}s` } as CSSProperties}>
        <Image
          className="jar-photo object-contain"
          src={jar.photo}
          fill
          unoptimized
          alt=""
          draggable={false}
          loading={index < 3 || index >= count - 2 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
        />
        <div className="label-band" style={bandStyle} aria-hidden="true">
          <motion.div
            className="label-strip"
            style={{
              transform: printTransform,
              backgroundImage: jar.print ? `url("${jar.print}")` : undefined,
            }}
          >
            {!jar.print && [0, 1].map((copy) => (
              <div className="plain-label" key={copy}>
                <span>AGRUMEA FARM</span>
                <strong>{jar.printTitle}</strong>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
      <button
        type="button"
        className="jar-handle"
        data-jar-index={index}
        aria-label={jar.name[language]}
        aria-describedby="jar-controls-hint"
        onClick={(event) => onPick(event.detail === 0)}
      />
    </motion.div>
  );
}

type Gesture = {
  pointerId: number;
  jar: number;
  x: number;
  y: number;
  time: number;
  velocity: number;
  axis: "x" | "y" | null;
};

type FloatingJarCanvasProps = {
  jars: readonly Jar[];
  onJarClick?: (jar: Jar) => void;
};

export default function FloatingJarCanvas({ jars, onJarClick }: FloatingJarCanvasProps) {
  const [language, setLanguage] = useState<Language>("en");
  const [floating, setFloating] = useState(true);
  const [labels] = useState(() => jars.map(() => motionValue(0)));
  const stage = useRef<HTMLElement>(null);
  const clickBlocked = useRef(false);
  const target = useRef(0);
  const reduced = useReducedMotion() ?? false;
  const progress = useSpring(0, { stiffness: 104, damping: 21, mass: 0.55 });
  const count = jars.length;
  const italian = language === "it";

  const moveTo = useCallback((position: number) => {
    if (count < 2) return;
    target.current = position;
    if (reduced) progress.jump(Math.round(position));
    else progress.set(position);
  }, [count, progress, reduced]);

  const step = useCallback((direction: number) => {
    moveTo(Math.round(target.current) + direction);
  }, [moveTo]);

  function returnHome() {
    if (!count) return;
    moveTo(Math.round(target.current / count) * count);
  }

  useEffect(() => {
    const surface = stage.current;
    if (!surface || !count) return;

    let gesture: Gesture | null = null;
    const overlayIsOpen = () => document.querySelector(".hud-dialog[open]") !== null;

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || overlayIsOpen()) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      moveTo(target.current + delta * units / travelPerJar);
    }

    function onPointerDown(event: PointerEvent) {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLButtonElement>(".jar-handle") : null;
      const jar = handle ? Number(handle.dataset.jarIndex) : modulus(Math.round(progress.get()), count);
      clickBlocked.current = false;
      gesture = { pointerId: event.pointerId, jar, x: event.clientX, y: event.clientY, time: event.timeStamp, velocity: 0, axis: null };
    }

    function onPointerMove(event: PointerEvent) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;

      if (!gesture.axis) {
        if (Math.hypot(dx, dy) < 5) return;
        gesture.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        clickBlocked.current = true;
      }

      if (event.cancelable) event.preventDefault();
      const elapsed = clamp(event.timeStamp - gesture.time, 8, 80);
      gesture.x = event.clientX;
      gesture.y = event.clientY;
      gesture.time = event.timeStamp;

      if (gesture.axis === "x") {
        const label = labels[gesture.jar];
        label.set(label.get() - dx / travelPerLabel);
        gesture.velocity = gesture.velocity * 0.55 + (dx / elapsed) * 0.45;
      } else {
        moveTo(target.current - dy / travelPerJar);
      }
    }

    function onPointerEnd(event: PointerEvent) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      if (event.type === "pointerup" && gesture.axis === "x" && !reduced && event.timeStamp - gesture.time < 90) {
        const label = labels[gesture.jar];
        const momentum = clamp(gesture.velocity * 75, -110, 110);
        label.set(label.get() - momentum / travelPerLabel);
      }
      gesture = null;
    }

    function onBlur() {
      gesture = null;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (overlayIsOpen() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLButtonElement>(".jar-handle") : null;
      if (handle && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        const label = labels[Number(handle.dataset.jarIndex)];
        label.set(label.get() + (event.key === "ArrowLeft" ? 0.12 : -0.12));
        event.preventDefault();
      } else if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === "ArrowUp" || event.key === "PageUp") {
        step(event.key === "ArrowDown" || event.key === "PageDown" ? 1 : -1);
        event.preventDefault();
      }
    }

    surface.addEventListener("pointerdown", onPointerDown);
    // Window-level tracking keeps the gesture intact across the other moving jars.
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    window.addEventListener("blur", onBlur);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      surface.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [count, labels, moveTo, progress, reduced, step]);

  return (
    <div className="sunjar-showcase" data-floating={floating}>
      <main id="jar-stage" className="stage-surface" ref={stage} aria-label={italian ? "Vetrina di vasetti" : "Jar showcase"}>
        <div className="wine-shape" aria-hidden="true" />
        <div className="wine-contour" aria-hidden="true" />
        <p id="jar-controls-hint" className="sr-only">
          {italian ? "Trascina in orizzontale o usa le frecce sinistra e destra per girare l’etichetta. Scorri per cambiare vasetto." : "Drag horizontally or use the left and right arrows to turn the label. Scroll to change jars."}
        </p>
        <div className="jar-field">
          {jars.map((jar, index) => (
            <JarLayer
              key={jar.id}
              jar={jar}
              index={index}
              count={count}
              progress={progress}
              labelOffset={labels[index]}
              reduced={reduced}
              language={language}
              onPick={(keyboard) => {
                if (keyboard || !clickBlocked.current) onJarClick?.(jar);
                clickBlocked.current = false;
              }}
            />
          ))}
        </div>
        {!count && <p className="empty-stage">{italian ? "Immagini non disponibili." : "Jar images unavailable."}</p>}
      </main>
      <MinimalHud
        language={language}
        onLanguage={(next) => {
          document.documentElement.lang = next;
          setLanguage(next);
        }}
        onHome={returnHome}
        onStep={step}
        floating={floating}
        onToggleFloat={() => setFloating((value) => !value)}
      />
    </div>
  );
}
