import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Ref } from "react";
import { detailCopy, type Jar, type Language } from "@/data/jars";

function formatWeight(grams: number, language: Language) {
  if (grams < 1000) return `${grams} g`;
  const kilograms = new Intl.NumberFormat(language).format(grams / 1000);
  return `${kilograms} kg`;
}

export default function JarDetailEditorial({ jar, language, sectionRef, onBack, preview }: {
  jar: Jar;
  language: Language;
  sectionRef?: Ref<HTMLElement>;
  onBack?: (event: { preventDefault: () => void }) => void;
  preview?: boolean;
}) {
  const copy = detailCopy[language];
  return (
    <section className="jar-detail-editorial" ref={sectionRef} id={preview ? undefined : "jar-details"} aria-labelledby={preview ? undefined : "jar-details-title"}>
      <h2 id={preview ? undefined : "jar-details-title"} className="sr-only">{copy.details}</h2>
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
        <Link className="jar-detail-back" href="/" prefetch={preview ? false : undefined} onNavigate={onBack}>
          <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
          {copy.back}
        </Link>
      </footer>
    </section>
  );
}
