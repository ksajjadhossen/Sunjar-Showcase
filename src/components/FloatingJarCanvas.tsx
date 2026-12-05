"use client";

import Image from "next/image";
import Link from "next/link";
import { animate, cancelFrame, frame, motion, motionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { tabletopPhoto, type Jar, type Language } from "@/data/jars";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import MinimalHud from "./MinimalHud";
import { useShowcaseLanguage } from "./ShowcaseLanguage";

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
  { distance: -2.35, x: -21, y: 57, phoneX: -33, phoneY: 49, size: 0.67, tilt: -24, opacity: 0 },
  { distance: -1.8, x: -12, y: 49, phoneX: -20, phoneY: 42, size: 0.7, tilt: -20, opacity: 0.84 },
  { distance: -1, x: 19, y: 44, phoneX: 12, phoneY: 39, size: 0.77, tilt: -15, opacity: 1 },
  { distance: 0, x: 50, y: 53, phoneX: 50, phoneY: 53, size: 1, tilt: 0, opacity: 1 },
  { distance: 1, x: 81, y: 59, phoneX: 89, phoneY: 65, size: 0.77, tilt: 14, opacity: 1 },
  { distance: 2, x: 115, y: 64, phoneX: 125, phoneY: 70, size: 0.7, tilt: 19, opacity: 0.92 },
  { distance: 2.65, x: 129, y: 60, phoneX: 146, phoneY: 69, size: 0.65, tilt: 24, opacity: 0 },
];

const wrapStart = path[0].distance;
const travelPerJar = 225;
const travelPerLabel = 290;
const driftMsPerJar = 48_000;
const interactionHoldMs = 2_400;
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
  const ease = 3 * squared - 2 * cubed;
  const curve = (key: "x" | "y" | "phoneX" | "phoneY" | "size" | "tilt") => {
    const startSlope = (to[key] - before[key]) / (to.distance - before.distance);
    const endSlope = (after[key] - from[key]) / (after.distance - from.distance);
    return from[key] + (to[key] - from[key]) * ease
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
    opacity: from.opacity + (to.opacity - from.opacity) * ease,
  };
}

type JarLayerProps = {
  jar: Jar;
  index: number;
  count: number;
  progress: MotionValue<number>;
  labelOffset: MotionValue<number>;
  hovered: boolean;
  focused: boolean;
  dragging: boolean;
  keyboardTurning: boolean;
  floating: boolean;
  reduced: boolean;
  language: Language;
  onHover: (index: number, entered: boolean) => void;
  onFocus: (index: number, entered: boolean) => void;
  onPick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function JarLayer({
  jar, index, count, progress, labelOffset, hovered, focused, dragging, keyboardTurning, floating,
  reduced, language, onHover, onFocus, onPick,
}: JarLayerProps) {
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
  const inspecting = hovered || focused;

  useMotionValueEvent(visibility, "change", (value) => {
    if (value === "hidden") labelOffset.jump(0);
  });

  useEffect(() => {
    if (dragging || keyboardTurning) return;

    const current = labelOffset.get();
    if (hovered && floating && !reduced) {
      const rotation = animate(labelOffset, current + 1, { duration: 18, ease: "linear", repeat: Infinity });
      return () => rotation.stop();
    }

    // Whole turns are the same front view. Return along the shorter arc.
    const front = Math.round(current);
    if (current === front) return;
    if (reduced) {
      labelOffset.jump(front);
      return;
    }

    const settle = animate(labelOffset, front, {
      duration: 0.7 + Math.abs(front - current) * 1.6,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => settle.stop();
  }, [dragging, floating, hovered, keyboardTurning, labelOffset, reduced]);

  return (
    <motion.div
      className="jar-layer"
      data-jar={jar.slug}
      data-inspecting={inspecting}
      style={{ transform, opacity, visibility, zIndex: inspecting ? 30 : zIndex }}
    >
      <div className="jar-suspension" style={{ "--float-phase": `${index * -3.4}s` } as CSSProperties}>
        <JarArtwork
          jar={jar}
          turns={labelOffset}
          eager={index < 3 || index >= count - 2}
          prominent={index === 0}
        />
        <Link
          href={`/jar/${jar.slug}`}
          className="jar-handle"
          data-jar-index={index}
          aria-label={jar.name[language]}
          aria-describedby="jar-controls-hint"
          draggable={false}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && event.buttons === 0) onHover(index, true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") onHover(index, false);
          }}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) onFocus(index, true);
          }}
          onBlur={() => onFocus(index, false)}
          onClick={onPick}
        />
      </div>
    </motion.div>
  );
}

type Gesture = {
  pointerId: number;
  jar: number;
  x: number;
  y: number;
  axis: "x" | "y" | null;
};

type FloatingJarCanvasProps = {
  jars: readonly Jar[];
};

export default function FloatingJarCanvas({ jars }: FloatingJarCanvasProps) {
  const [language, setLanguage] = useShowcaseLanguage();
  const [floating, setFloating] = useState(true);
  const [hoveredJar, setHoveredJar] = useState<number | null>(null);
  const [focusedJar, setFocusedJar] = useState<number | null>(null);
  const [draggingJar, setDraggingJar] = useState<number | null>(null);
  const [keyboardJar, setKeyboardJar] = useState<number | null>(null);
  const [labels] = useState(() => jars.map(() => motionValue(0)));
  const [drift] = useState(() => motionValue(0));
  const stage = useRef<HTMLElement>(null);
  const clickBlocked = useRef(false);
  const target = useRef(0);
  const resumeAfter = useRef(0);
  const reduced = useReducedMotionPreference();
  const manualProgress = useSpring(0, { stiffness: 64, damping: 16, mass: 1 });
  const driftSpeed = useSpring(1, { stiffness: 145, damping: 25 });
  const progress = useTransform(() => manualProgress.get() + drift.get());
  const count = jars.length;
  const italian = language === "it";
  const inspecting = hoveredJar !== null || focusedJar !== null;

  useEffect(() => {
    driftSpeed.set(inspecting ? 0 : 1);
  }, [driftSpeed, inspecting]);

  const holdPosition = useCallback(() => {
    target.current = manualProgress.get();
    manualProgress.jump(target.current);
  }, [manualProgress]);

  function hover(index: number, entered: boolean) {
    if (entered) holdPosition();
    setHoveredJar((current) => entered ? index : current === index ? null : current);
  }

  const focus = useCallback((index: number, entered: boolean) => {
    if (entered) holdPosition();
    else setKeyboardJar((current) => current === index ? null : current);
    setFocusedJar((current) => entered ? index : current === index ? null : current);
  }, [holdPosition]);

  const moveTo = useCallback((position: number) => {
    if (count < 2) return;
    resumeAfter.current = performance.now() + interactionHoldMs;
    const offset = position - drift.get();
    target.current = offset;
    if (reduced) manualProgress.jump(Math.round(position) - drift.get());
    else manualProgress.set(offset);
  }, [count, drift, manualProgress, reduced]);

  const step = useCallback((direction: number) => {
    moveTo(Math.round(target.current + drift.get()) + direction);
  }, [drift, moveTo]);

  function returnHome() {
    if (!count) return;
    moveTo(Math.round((target.current + drift.get()) / count) * count);
  }

  useEffect(() => {
    const surface = stage.current;
    if (!surface || !count) return;

    let gesture: Gesture | null = null;
    const overlayIsOpen = () => document.querySelector(".hud-dialog[open]") !== null;

    const advanceDrift = ({ delta, timestamp }: { delta: number; timestamp: number }) => {
      const speed = driftSpeed.get();
      if (speed < 0.002 || gesture || timestamp < resumeAfter.current || document.hidden || overlayIsOpen()) return;

      drift.set(modulus(drift.get() + speed * delta / driftMsPerJar, count));
    };

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || overlayIsOpen()) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      moveTo(target.current + drift.get() + delta * units / travelPerJar);
    }

    function onPointerDown(event: PointerEvent) {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(".jar-handle") : null;
      const jar = handle ? Number(handle.dataset.jarIndex) : modulus(Math.round(progress.get()), count);
      clickBlocked.current = false;
      gesture = { pointerId: event.pointerId, jar, x: event.clientX, y: event.clientY, axis: null };
    }

    function onPointerMove(event: PointerEvent) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;

      if (!gesture.axis) {
        if (Math.hypot(dx, dy) < 5) return;
        gesture.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        clickBlocked.current = true;
        if (gesture.axis === "x") {
          labels[gesture.jar].stop();
          setDraggingJar(gesture.jar);
        }
      }

      if (event.cancelable) event.preventDefault();
      gesture.x = event.clientX;
      gesture.y = event.clientY;

      if (gesture.axis === "x") {
        const label = labels[gesture.jar];
        label.set(label.get() - dx / travelPerLabel);
      } else {
        moveTo(target.current + drift.get() - dy / travelPerJar);
      }
    }

    function onPointerEnd(event: PointerEvent) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      if (gesture.axis === "x") setDraggingJar(null);
      gesture = null;
    }

    function onBlur() {
      gesture = null;
      setDraggingJar(null);
      setHoveredJar(null);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (overlayIsOpen() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(".jar-handle") : null;
      if (handle && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        const index = Number(handle.dataset.jarIndex);
        const label = labels[index];
        focus(index, true);
        setKeyboardJar(index);
        label.stop();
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
    if (floating && !reduced && count > 1) frame.update(advanceDrift, true);

    return () => {
      cancelFrame(advanceDrift);
      surface.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [count, drift, driftSpeed, floating, focus, labels, moveTo, progress, reduced, step]);

  return (
    <div className="sunjar-showcase" data-floating={floating} data-inspecting={inspecting}>
      <main id="jar-stage" className="stage-surface" ref={stage} aria-label={italian ? "Vetrina di vasetti" : "Jar showcase"}>
        <div className="stage-backdrop" aria-hidden="true">
          <Image className="tabletop-photo" src={tabletopPhoto} fill unoptimized alt="" loading="eager" />
        </div>
        <p id="jar-controls-hint" className="sr-only">
          {italian ? "Trascina in orizzontale o usa le frecce sinistra e destra per girare l’etichetta. Scorri per cambiare vasetto." : "Drag horizontally or use the left and right arrows to turn the label. Scroll to change jars."}
        </p>
        <div className="jar-field">
          {jars.map((jar, index) => (
            <JarLayer
              key={jar.slug}
              jar={jar}
              index={index}
              count={count}
              progress={progress}
              labelOffset={labels[index]}
              hovered={hoveredJar === index}
              focused={focusedJar === index}
              dragging={draggingJar === index}
              keyboardTurning={keyboardJar === index}
              floating={floating}
              reduced={reduced}
              language={language}
              onHover={hover}
              onFocus={focus}
              onPick={(event) => {
                if (event.detail !== 0 && clickBlocked.current) event.preventDefault();
                clickBlocked.current = false;
              }}
            />
          ))}
        </div>
        {!count && <p className="empty-stage">{italian ? "Immagini non disponibili." : "Jar images unavailable."}</p>}
      </main>
      <MinimalHud
        language={language}
        onLanguage={setLanguage}
        onHome={returnHome}
        onStep={step}
        floating={floating}
        onToggleFloat={() => setFloating((value) => !value)}
      />
    </div>
  );
}
