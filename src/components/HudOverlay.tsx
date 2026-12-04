"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Menu, Sun, X } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { farmLinks, farmUrl, shopUrl, type DisplayJar, type Language } from "@/data/floatingJars";

type HudProps = {
  jars: readonly DisplayJar[];
  active: number;
  language: Language;
  onLanguage: (language: Language) => void;
  onStep: (direction: number) => void;
  onSelect: (index: number) => void;
};

export default function HudOverlay({ jars, active, language, onLanguage, onStep, onSelect }: HudProps) {
  const italian = language === "it";
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [showCatalogue, setShowCatalogue] = useState(false);
  const number = (value: number) => String(value).padStart(2, "0");

  function openMenu() {
    flushSync(() => setShowCatalogue(false));
    dialog.current?.showModal();
  }

  function selectJar(index: number) {
    dialog.current?.close();
    onSelect(index);
  }

  function changePanel(pantry: boolean) {
    flushSync(() => setShowCatalogue(pantry));
    heading.current?.focus();
  }

  return (
    <>
      <header className="stage-header">
        <div className="language-switch" role="group" aria-label={italian ? "Lingua" : "Language"}>
          <button type="button" lang="it" aria-label="Italiano" aria-pressed={italian} onClick={() => onLanguage("it")}>IT</button>
          <span aria-hidden="true">/</span>
          <button type="button" lang="en" aria-label="English" aria-pressed={!italian} onClick={() => onLanguage("en")}>EN</button>
        </div>

        <button type="button" className="stage-wordmark" aria-label={italian ? "Agrumea Farm, inizio" : "Agrumea Farm, home"} onClick={() => onSelect(0)}>
          <Sun size={25} strokeWidth={1.05} aria-hidden="true" />
          <span>AGRUMEA <em>Farm</em></span>
        </button>

        <button type="button" className="menu-toggle" aria-haspopup="dialog" aria-controls="site-navigation" onClick={openMenu}>
          Menu <Menu size={19} strokeWidth={1.45} aria-hidden="true" />
        </button>
      </header>

      <footer className="stage-footer">
        <a className="privacy-link" href={farmUrl("/privacy", language)}>{italian ? "Privacy e cookie" : "Privacy & Cookies"}</a>
        <button className="discover-button" type="button" onClick={() => onStep(1)}>
          <span className="discover-icon"><ChevronDown size={16} strokeWidth={1.45} aria-hidden="true" /></span>
          <span>{italian ? "Scorri per scoprire" : "Scroll to discover"}</span>
        </button>
        <div className="jar-navigation" role="group" aria-label={italian ? "Scorri i vasetti" : "Browse jars"}>
          <button type="button" aria-label={italian ? "Vasetto precedente" : "Previous jar"} onClick={() => onStep(-1)}>
            <ChevronLeft size={16} strokeWidth={1.55} aria-hidden="true" />
          </button>
          <span className="jar-count" aria-hidden="true">{number(active + 1)} / {number(jars.length)}</span>
          <button type="button" aria-label={italian ? "Vasetto successivo" : "Next jar"} onClick={() => onStep(1)}>
            <ChevronRight size={16} strokeWidth={1.55} aria-hidden="true" />
          </button>
        </div>
      </footer>

      <dialog
        id="site-navigation"
        className="navigation-dialog"
        ref={dialog}
        aria-labelledby="navigation-title"
        closedby="any"
      >
        <div className="navigation-panel">
          <div className="navigation-heading">
            <h1 id="navigation-title" ref={heading} tabIndex={-1}>
              {showCatalogue ? (italian ? "Dispensa" : "Pantry") : "Menu"}
            </h1>
            <form method="dialog">
              <button className="close-menu" type="submit" aria-label={italian ? "Chiudi menu" : "Close menu"} autoFocus>
                <X size={23} strokeWidth={1.35} aria-hidden="true" />
              </button>
            </form>
          </div>

          {showCatalogue ? (
            <>
              <button className="back-to-menu" type="button" onClick={() => changePanel(false)}>{italian ? "Torna al menu" : "Back to menu"}</button>
              <ul className="catalogue-menu">
                {jars.map((jar, index) => (
                  <li key={jar.id}>
                    <button type="button" aria-current={active === index ? "true" : undefined} onClick={() => selectJar(index)}>
                      <span style={{ background: jar.paper }} aria-hidden="true" />
                      {jar.name[language]}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <nav aria-label={italian ? "Navigazione principale" : "Main navigation"}>
              <ul className="navigation-list">
                <li><button type="button" onClick={() => selectJar(0)}>Home</button></li>
                <li><button type="button" onClick={() => changePanel(true)}>{italian ? "Dispensa" : "Pantry"}</button></li>
                {farmLinks.map(({ label, path }) => <li key={path}><a href={farmUrl(path, language)}>{label[language]}</a></li>)}
                <li><a href={shopUrl}>Shop</a></li>
              </ul>
            </nav>
          )}
        </div>
      </dialog>
    </>
  );
}

