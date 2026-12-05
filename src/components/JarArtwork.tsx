"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Jar } from "@/data/jars";

type JarArtworkProps = {
  jar: Jar;
  turns?: MotionValue<number>;
  singleTurn?: boolean;
  eager?: boolean;
  prominent?: boolean;
};

export default function JarArtwork({ jar, turns, singleTurn, eager, prominent }: JarArtworkProps) {
  const { label } = jar;
  const frontEdge = label.frontCenter - 0.5 / label.repeatWidth;
  const printTransform = useTransform(() => {
    const turn = turns?.get() ?? 0;
    // Keep a full forward turn continuous across both prints. Longer drags wrap by one print width.
    const position = singleTurn || (turn >= 0 && turn <= 1) ? turn : turn - Math.floor(turn);
    const shift = (frontEdge + position) * -50;
    return `translate3d(${shift}%, 0, 0)`;
  });

  return (
    <div className="jar-artwork" aria-hidden="true">
      <Image
        className="object-contain"
        src={jar.image}
        fill
        unoptimized
        alt=""
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={prominent ? "high" : "auto"}
      />
      <div className="label-band" style={{ backgroundColor: label.paper }}>
        <span className="label-fallback">{label.title}</span>
        <motion.div
          className="label-strip"
          style={{
            width: `${label.repeatWidth * 200}%`,
            transform: printTransform,
            backgroundImage: `url("${label.src}")`,
          }}
        />
      </div>
    </div>
  );
}
