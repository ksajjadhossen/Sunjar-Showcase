"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Jar } from "@/data/jars";

type JarArtworkProps = {
  jar: Jar;
  turns?: MotionValue<number>;
  eager?: boolean;
  prominent?: boolean;
};

export default function JarArtwork({ jar, turns, eager, prominent }: JarArtworkProps) {
  const { label } = jar;
  const frontEdge = label.frontCenter - 0.5 / label.repeatWidth;
  const printTransform = useTransform(() => {
    const offset = frontEdge + (turns?.get() ?? 0);
    // Each half of the strip contains the same print, so a complete turn has no visible seam.
    const shift = (offset - Math.floor(offset)) * -50;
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
