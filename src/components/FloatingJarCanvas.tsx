"use client";

import Image from "next/image";
import Link from "next/link";
import { animate, motion, motionValue, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { tabletopPhoto, type Jar, type Language } from "@/data/jars";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import JarArtwork from "./JarArtwork";
import { readJarPose, useJarTransition } from "./JarTransition";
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
  { distance: -2.35, x: -21, y: 57, phoneX: -33, phoneY: 49, size: 0.67, tilt: -8, opacity: 0 },
  { distance: -1.8, x: -12, y: 49, phoneX: -20, phoneY: 42, size: 0.7, tilt: -7, opacity: 0.84 },
  { distance: -1, x: 19, y: 44, phoneX: 12, phoneY: 39, size: 0.77, tilt: -6, opacity: 1 },
  { distance: 0, x: 50, y: 53, phoneX: 50, phoneY: 53, size: 1, tilt: 0, opacity: 1 },
  { distance: 1, x: 81, y: 59, phoneX: 89, phoneY: 65, size: 0.77, tilt: 7, opacity: 1 },
  { distance: 2, x: 115, y: 64, phoneX: 125, phoneY: 70, size: 0.7, tilt: 8, opacity: 0.92 },
  { distance: 2.65, x: 129, y: 60, phoneX: 146, phoneY: 69, size: 0.65, tilt: 9, opacity: 0 },
];

const wrapStart = path[0].distance;
const travelPerJar = 225;
const travelPerLabel = 290;
const reactionSpring = { stiffness: 124, damping: 23, mass: 0.92 };
const labelSpring = { stiffness: 115, damping: 20, mass: 0.85, restDelta: 0.0005, restSpeed: 0.01 };
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const compactStageQuery = "(max-width: 740px) and (orientation: portrait)";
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

function trackPose(index: number, count: number, position: number) {
  if (count === 1) return samplePose(0);

  // The queue wraps while the jar is transparent at either end of the track.
  const start = Math.max(wrapStart, -count / 2);
  const distance = modulus(index - position - start, count) + start;
  const point = samplePose(distance);
  const edgeFade = clamp(Math.min(distance - start, count + start - distance) / 0.55, 0, 1);
  return { ...point, opacity: point.opacity * edgeFade };
}

type PointerPosition = { x: number; y: number };
type StageGeometry = {
  left: number;
  top: number;
  width: number;
  height: number;
  jarWidth: number;
  jarHeight: number;
  compact: boolean;
};
type Proximity = { index: number; strength: number };
const noProximity: Proximity = { index: -1, strength: 0 };

function nearestJar(pointer: PointerPosition, stage: StageGeometry, count: number, position: number): Proximity {
  const reach = clamp(stage.jarWidth * 0.23, 42, 88);
  let nearest = reach;
  let nearestRadius = Infinity;
  let index = -1;

  for (let candidate = 0; candidate < count; candidate++) {
    const pose = trackPose(candidate, count, position);
    if (pose.opacity < 0.05) continue;

    const x = (stage.compact ? pose.phoneX : pose.x) * stage.width / 100;
    const y = (stage.compact ? pose.phoneY : pose.y) * stage.height / 100;
    const halfWidth = stage.jarWidth * pose.size / 2;
    const halfHeight = stage.jarHeight * pose.size / 2;
    if (x + halfWidth < 0 || x - halfWidth > stage.width) continue;

    const dx = pointer.x - stage.left - x;
    const dy = pointer.y - stage.top - y;
    const radius = Math.hypot(dx / halfWidth, dy / halfHeight);
    const distance = radius <= 1 ? 0 : Math.hypot(dx, dy) * (1 - 1 / radius);
    if (distance > nearest || (distance === nearest && radius >= nearestRadius)) continue;
    nearest = distance;
    nearestRadius = radius;
    index = candidate;
  }

  const amount = 1 - nearest / reach;
  return { index, strength: amount * amount * (3 - 2 * amount) };
}

type LabelMotion = {
  turns: MotionValue<number>;
  spinning: boolean;
};

function stopLabel(label: LabelMotion) {
  label.spinning = false;
  label.turns.stop();
}

function settleLabel(label: LabelMotion, reduced: boolean, velocity = 0, delay = 0) {
  stopLabel(label);
  const current = label.turns.get();
  const front = Math.round(current);

  if (current === front || (reduced && delay === 0)) {
    label.turns.jump(0);
    return;
  }

  animate(label.turns, front, {
    ...(reduced ? { duration: 0 } : { type: "spring" as const, ...labelSpring, velocity }),
    delay,
    onComplete: () => label.turns.jump(0, false),
  });
}

function spinLabel(label: LabelMotion, delay = 0) {
  if (label.spinning) return;

  label.turns.stop();
  label.spinning = true;
  animate(label.turns, label.turns.get() + 1, {
    duration: 4.2,
    delay,
    ease: [0.45, 0, 0.35, 1],
    onComplete: () => settleLabel(label, false),
  });
}

function readShowcasePose(visual: HTMLElement, turns: number) {
  const suspension = visual.parentElement;
  const layer = suspension?.parentElement;
  return suspension && layer ? readJarPose(visual, turns, layer, suspension) : null;
}

type JarLayerProps = {
  jar: Jar;
  index: number;
  count: number;
  progress: MotionValue<number>;
  proximity: MotionValue<Proximity>;
  label: LabelMotion;
  hoveredJar: number | null;
  focused: boolean;
  dragging: boolean;
  floating: boolean;
  reduced: boolean;
  language: Language;
  onHover: (index: number, entered: boolean) => void;
  onFocus: (index: number, entered: boolean) => void;
  onPick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function JarLayer({
  jar, index, count, progress, proximity, label, hoveredJar, focused, dragging, floating,
  reduced, language, onHover, onFocus, onPick,
}: JarLayerProps) {
  const { activeSlug, returning, start } = useJarTransition();
  const visual = useRef<HTMLDivElement>(null);
  const pose = useTransform(progress, (position) => trackPose(index, count, position));
  const restingTilt = useTransform(pose, (point) => clamp(point.tilt + jar.showcaseTilt, -8, 12));

  const transform = useTransform(() => {
    const { x, y, phoneX, phoneY, size } = pose.get();
    const left = `calc(${x} * var(--wide-x) + ${phoneX} * var(--phone-x))`;
    const top = `calc(${y} * var(--wide-y) + ${phoneY} * var(--phone-y))`;
    return `translate3d(${left}, ${top}, 0) translate(-50%, -50%) rotate(${restingTilt.get()}deg) scale(${size})`;
  });
  const opacity = useTransform(pose, (point) => point.opacity);
  const visibility = useTransform(pose, (point) => point.opacity > 0.001 ? "visible" : "hidden");
  const zIndex = useTransform(pose, (point) => 20 - Math.floor(Math.abs(point.distance) * 2));
  const inspecting = !returning && (hoveredJar === index || dragging || (hoveredJar === null && focused));
  const approachTarget = useTransform(() => {
    const near = proximity.get();
    if (inspecting) return 1;
    return floating && hoveredJar === null && near.index === index ? near.strength * 0.85 : 0;
  });
  const neighborTarget = useTransform(() => {
    const near = proximity.get();
    const source = hoveredJar ?? near.index;
    if (!floating || inspecting || source < 0 || source === index) return 0;

    const distance = modulus(index - source + count / 2, count) - count / 2;
    const falloff = clamp(1.5 - Math.abs(distance) / 2, 0, 1);
    return Math.sign(distance) * falloff * (hoveredJar === null ? near.strength : 1);
  });
  const approach = useSpring(approachTarget, reactionSpring);
  const neighbor = useSpring(neighborTarget, reactionSpring);
  const artworkTransform = useTransform(() => {
    const attention = clamp(approach.get(), 0, 1);
    const sway = clamp(neighbor.get(), -1, 1);
    const phase = label.turns.get() * Math.PI * 2;
    const depth = (1 - Math.cos(phase)) / 2;
    const lift = 8 * attention + 3 * Math.abs(sway) + 2 * depth;
    const correction = -restingTilt.get() * attention * 0.94 + 1.4 * sway;
    const scale = 1 + 0.055 * attention + 0.012 * Math.abs(sway) + 0.004 * depth;
    return `perspective(850px) translate3d(${5 * sway}px, ${-lift}px, 0) rotateZ(${correction}deg) rotateY(${Math.sin(phase) * 2.5}deg) scale(${scale})`;
  });

  useMotionValueEvent(visibility, "change", (value) => {
    if (value === "hidden") settleLabel(label, true);
  });

  return (
    <motion.div
      className="jar-layer"
      data-jar={jar.slug}
      data-dragging={dragging}
      data-inspecting={inspecting}
      style={{ transform, opacity, visibility, zIndex: inspecting ? 30 : zIndex }}
    >
      <div className="jar-suspension" style={{ "--float-phase": `${index * -3.4}s` } as CSSProperties}>
        <motion.div
          className="jar-visual"
          ref={visual}
          style={{
            transform: reduced || returning ? undefined : artworkTransform,
            visibility: activeSlug === jar.slug || returning?.jar.slug === jar.slug ? "hidden" : undefined,
          }}
        >
          <JarArtwork
            jar={jar}
            turns={label.turns}
            eager={index < 3 || index >= count - 2}
            prominent={index === 0}
          />
        </motion.div>
        <Link
          href={`/jar/${jar.slug}`}
          prefetch={true}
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
          onNavigate={(event) => {
            const node = visual.current;
            if (!node) return;
            const source = readShowcasePose(node, label.turns.get());
            if (!source) return;
            event.preventDefault();
            start(jar, source, progress.get(), floating);
          }}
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
  time: number;
  velocity: number;
  axis: "x" | "y" | null;
};

type FloatingJarCanvasProps = {
  jars: readonly Jar[];
};

export default function FloatingJarCanvas({ jars }: FloatingJarCanvasProps) {
  const [language, setLanguage] = useShowcaseLanguage();
  const { returning, showcaseReady } = useJarTransition();
  const returnIndex = returning ? jars.findIndex((jar) => jar.slug === returning.jar.slug) : -1;
  const returnPosition = returning?.origin?.position ?? Math.max(0, returnIndex);
  const [floating, setFloating] = useState(returning?.origin?.floating ?? true);
  const [hoveredJar, setHoveredJar] = useState<number | null>(null);
  const [focusedJar, setFocusedJar] = useState<number | null>(null);
  const [draggingJar, setDraggingJar] = useState<number | null>(null);
  const [labels] = useState<LabelMotion[]>(() => jars.map(() => ({
    turns: motionValue(0),
    spinning: false,
  })));
  const stage = useRef<HTMLElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const interactedLabels = useRef(new Set<number>());
  const introCancelled = useRef(false);
  const clickBlocked = useRef(false);
  const target = useRef(returnPosition);
  const restoreFocus = useRef<HTMLAnchorElement | null>(null);
  const reduced = useReducedMotionPreference();
  const progress = useSpring(returnPosition, { stiffness: 92, damping: 19.5, mass: 1, restDelta: 0.0008, restSpeed: 0.007 });
  const pointer = useMotionValue<PointerPosition | null>(null);
  const geometry = useMotionValue<StageGeometry | null>(null);
  const count = jars.length;
  const italian = language === "it";
  const proximity = useTransform(() => {
    const location = pointer.get();
    const bounds = geometry.get();
    const position = progress.get();
    if (!location || !bounds || reduced || !floating) return noProximity;
    return nearestJar(location, bounds, count, position);
  });

  useLayoutEffect(() => {
    const surface = stage.current;
    if (!returning || !surface || returnIndex < 0) return;

    introCancelled.current = true;
    target.current = returnPosition;
    progress.jump(returnPosition);
    labels.forEach((label) => settleLabel(label, true));
    pointer.jump(null);

    const handle = surface.querySelector<HTMLAnchorElement>(`.jar-handle[data-jar-index="${returnIndex}"]`);
    const visual = handle?.parentElement?.querySelector<HTMLElement>(".jar-visual");
    if (!handle || !visual) return;
    restoreFocus.current = handle;

    let cancelled = false;
    let measured = false;
    let frame = requestAnimationFrame(() => {
      setHoveredJar(null);
      const images = [...surface.querySelectorAll<HTMLImageElement>("img")].filter((photo) => {
        const layer = photo.closest<HTMLElement>(".jar-layer");
        if (!layer) return true;
        const bounds = layer.getBoundingClientRect();
        return getComputedStyle(layer).visibility === "visible" && bounds.right > 0 && bounds.left < surface.clientWidth;
      });
      const print = new window.Image();
      print.src = returning.jar.label.src;
      void Promise.allSettled([...images.map((image) => image.decode()), print.decode()]).then(() => {
        if (cancelled) return;
        frame = requestAnimationFrame(() => {
          const pose = readShowcasePose(visual, 0);
          if (pose) {
            measured = true;
            showcaseReady(returning, pose);
          }
        });
      });
    });
    const observer = new ResizeObserver(() => {
      // Refresh the endpoint on resize once the first measured scene is ready.
      if (!measured) return;
      const pose = readShowcasePose(visual, 0);
      if (pose) showcaseReady(returning, pose);
    });
    observer.observe(surface);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [labels, pointer, progress, returnIndex, returnPosition, returning, showcaseReady]);

  useLayoutEffect(() => {
    if (returning || !restoreFocus.current) return;
    restoreFocus.current.focus({ preventScroll: true });
    restoreFocus.current = null;
  }, [returning]);

  useEffect(() => {
    const surface = stage.current;
    const jar = surface?.querySelector<HTMLElement>(".jar-layer");
    if (!surface || !jar) return;

    const compact = window.matchMedia(compactStageQuery);
    const measure = () => {
      const { left, top, width, height } = surface.getBoundingClientRect();
      geometry.set({
        left, top, width, height,
        jarWidth: jar.offsetWidth,
        jarHeight: jar.offsetHeight,
        compact: compact.matches,
      });
    };

    // Measure the untransformed jar dimensions on resize. Pointer updates only use MotionValues.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    observer.observe(jar);
    compact.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      compact.removeEventListener("change", measure);
    };
  }, [count, geometry]);

  useEffect(() => {
    const surface = stage.current;
    let cancelled = false;

    function cleanUp() {
      cancelled = true;
      labels.forEach(stopLabel);
    }

    if (!surface || window.matchMedia(reducedMotionQuery).matches) return cleanUp;

    const bounds = surface.getBoundingClientRect();
    const visible = Array.from(surface.querySelectorAll<HTMLAnchorElement>(".jar-handle")).filter((handle) => {
      const rect = handle.getBoundingClientRect();
      return rect.right > bounds.left && rect.left < bounds.right
        && rect.bottom > bounds.top && rect.top < bounds.bottom
        && getComputedStyle(handle).visibility === "visible";
    });

    visible.forEach((handle, order) => {
      const index = Number(handle.dataset.jarIndex);
      const photo = handle.parentElement?.querySelector("img");
      const print = new window.Image();
      print.src = jars[index].label.src;

      void Promise.allSettled([photo?.decode(), print.decode()]).then(() => {
        if (cancelled || introCancelled.current || interactedLabels.current.has(index)) return;
        if (getComputedStyle(handle).visibility === "visible") spinLabel(labels[index], order * 0.09);
      });
    });

    return cleanUp;
  }, [jars, labels]);

  useEffect(() => {
    if (floating && !reduced) return;
    introCancelled.current = true;
    labels.forEach((label) => settleLabel(label, reduced));
  }, [floating, labels, reduced]);

  const holdPosition = useCallback(() => {
    target.current = progress.get();
    progress.jump(target.current);
  }, [progress]);

  function hover(index: number, entered: boolean) {
    if (entered) {
      interactedLabels.current.add(index);
      if (floating && !reduced) spinLabel(labels[index]);
    }
    setHoveredJar((current) => entered ? index : current === index ? null : current);
  }

  const focus = useCallback((index: number, entered: boolean) => {
    setFocusedJar((current) => entered ? index : current === index ? null : current);
  }, []);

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

    const overlayIsOpen = () => document.querySelector(".hud-dialog[open]") !== null;

    function clearPointer() {
      pointer.set(null);
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || overlayIsOpen()) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      moveTo(target.current + delta * units / travelPerJar);
    }

    function onPointerDown(event: PointerEvent) {
      if (gesture.current || !event.isPrimary || event.button !== 0) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(".jar-handle") : null;
      const jar = handle ? Number(handle.dataset.jarIndex) : modulus(Math.round(progress.get()), count);
      clickBlocked.current = false;
      gesture.current = {
        pointerId: event.pointerId,
        jar,
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
        velocity: 0,
        axis: null,
      };
    }

    function onPointerMove(event: PointerEvent) {
      const active = gesture.current;
      if (!active && event.pointerType === "mouse" && event.target instanceof Node && surface?.contains(event.target)) {
        pointer.set({ x: event.clientX, y: event.clientY });
      }
      if (!active || active.pointerId !== event.pointerId) return;
      const dx = event.clientX - active.x;
      const dy = event.clientY - active.y;

      if (!active.axis) {
        if (Math.hypot(dx, dy) < 5) return;
        active.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        clickBlocked.current = true;
        if (active.axis === "x") {
          holdPosition();
          interactedLabels.current.add(active.jar);
          stopLabel(labels[active.jar]);
          setDraggingJar(active.jar);
        }
      }

      if (event.cancelable) event.preventDefault();
      const elapsed = Math.max(8, event.timeStamp - active.time);
      active.x = event.clientX;
      active.y = event.clientY;
      active.time = event.timeStamp;

      if (active.axis === "x") {
        const { turns } = labels[active.jar];
        const change = -dx / travelPerLabel;
        const velocity = clamp(change * 1000 / elapsed, -2.4, 2.4);
        active.velocity = active.velocity * 0.45 + velocity * 0.55;
        turns.set(turns.get() + change);
      } else {
        moveTo(target.current - dy / travelPerJar);
      }
    }

    function onPointerEnd(event: PointerEvent) {
      const active = gesture.current;
      if (!active || active.pointerId !== event.pointerId) return;
      if (active.axis === "x") {
        const velocity = event.type === "pointerup" && event.timeStamp - active.time < 90 ? active.velocity : 0;
        settleLabel(labels[active.jar], reduced, velocity);
        setDraggingJar(null);
      }
      gesture.current = null;
    }

    function onBlur() {
      const active = gesture.current;
      if (active?.axis === "x") settleLabel(labels[active.jar], reduced);
      gesture.current = null;
      setDraggingJar(null);
      setHoveredJar(null);
      clearPointer();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (overlayIsOpen() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const handle = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(".jar-handle") : null;
      if (handle && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        const index = Number(handle.dataset.jarIndex);
        const label = labels[index];
        focus(index, true);
        interactedLabels.current.add(index);
        stopLabel(label);
        label.turns.set(label.turns.get() + (event.key === "ArrowLeft" ? 0.12 : -0.12));
        settleLabel(label, reduced, 0, reduced ? 0.65 : 0.35);
        event.preventDefault();
      } else if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === "ArrowUp" || event.key === "PageUp") {
        step(event.key === "ArrowDown" || event.key === "PageDown" ? 1 : -1);
        event.preventDefault();
      }
    }

    surface.addEventListener("pointerdown", onPointerDown);
    surface.addEventListener("pointerleave", clearPointer);
    // Window-level tracking keeps the gesture intact across the other moving jars.
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    window.addEventListener("blur", onBlur);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      surface.removeEventListener("pointerdown", onPointerDown);
      surface.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [count, focus, holdPosition, labels, moveTo, pointer, progress, reduced, step]);

  return (
    <div className="sunjar-showcase" data-floating={floating} data-returning={!!returning}>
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
              proximity={proximity}
              label={labels[index]}
              hoveredJar={hoveredJar}
              focused={focusedJar === index}
              dragging={draggingJar === index}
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
