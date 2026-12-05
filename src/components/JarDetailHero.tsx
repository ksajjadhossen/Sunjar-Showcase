"use client";

import Link from "next/link";
import { motion, type MotionValue } from "framer-motion";
import { ArrowDown, ArrowLeft } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { detailCopy, type Jar, type Language } from "@/data/jars";
import { LanguageSwitch } from "./ShowcaseLanguage";

export const tuckedOffset = 46;
export const tuckedScale = 0.98;

type JarDetailHeroProps = {
  jar: Jar;
  language: Language;
  onLanguage: (language: Language) => void;
  children: ReactNode;
  preview?: boolean;
  titleOpacity?: MotionValue<number> | number;
  onBack?: (event: { preventDefault: () => void }) => void;
};

export default function JarDetailHero({ jar, language, onLanguage, children, preview, titleOpacity, onBack }: JarDetailHeroProps) {
  const copy = detailCopy[language];
  const titleLines = jar.displayTitleLines[language];
  const titleSize = Math.min(11.5, 134 / Math.max(...titleLines.map((line) => line.length)));

  return (
    <div
      className="jar-detail-stage"
      style={{ "--jar-paper": jar.label.paper, "--title-size": `${titleSize}vw` } as CSSProperties}
    >
      <header className="jar-detail-bar">
        <Link className="jar-detail-back" href="/" prefetch={preview ? false : undefined} onNavigate={onBack}>
          <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
          {copy.back}
        </Link>
        <span className="jar-detail-brand">sunjar_showcase</span>
        <LanguageSwitch language={language} onLanguage={onLanguage} />
      </header>

      <motion.div className="jar-detail-heading" style={{ opacity: titleOpacity }}>
        <h1 id={preview ? undefined : "product-title"} tabIndex={preview ? undefined : -1} data-stage-entry>
          <span className="sr-only">{jar.name[language]}</span>
          {titleLines.map((line, index) => <span key={index} aria-hidden="true">{line}</span>)}
        </h1>
      </motion.div>

      {children}

      <p className="jar-detail-caption jar-detail-category" data-stage-entry>{jar.categoryLabel[language]}</p>
      <p className="jar-detail-caption jar-detail-origin" data-stage-entry>{jar.originLabel[language]}</p>
      <a href="#jar-details" className="jar-detail-discover">
        <span className="max-md:sr-only">{copy.details}</span>
        <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" />
      </a>
    </div>
  );
}
