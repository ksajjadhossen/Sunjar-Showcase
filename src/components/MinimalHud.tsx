"use client";

import { ChevronDown, Menu, Sun, X } from "lucide-react";
import { useRef } from "react";
import type { Language } from "@/data/jars";

type MinimalHudProps = {
  language: Language;
  onLanguage: (language: Language) => void;
  onHome: () => void;
  onStep: (direction: number) => void;
  floating: boolean;
  onToggleFloat: () => void;
};

export default function MinimalHud({ language, onLanguage, onHome, onStep, floating, onToggleFloat }: MinimalHudProps) {
  const italian = language === "it";
  const menu = useRef<HTMLDialogElement>(null);
  const privacy = useRef<HTMLDialogElement>(null);
  const privacyTitle = italian ? "Privacy e cookie" : "Privacy & Cookies";

  function navigate(action: () => void) {
    menu.current?.close();
    action();
  }

  return (
    <>
      <header className="hud hud-top">
        <div className="language-switch" role="group" aria-label={italian ? "Lingua" : "Language"}>
          <button type="button" lang="it" aria-label="Italiano" aria-pressed={italian} onClick={() => onLanguage("it")}>IT</button>
          <button type="button" lang="en" aria-label="English" aria-pressed={!italian} onClick={() => onLanguage("en")}>EN</button>
        </div>
        <h1 className="wordmark">
          <span className="wordmark-emblem" aria-hidden="true"><Sun strokeWidth={1.35} /></span>
          <span>SUNJAR SHOWCASE</span>
        </h1>
        <button type="button" className="menu-trigger" aria-controls="showcase-menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <span>Menu</span>
          <span className="menu-emblem" aria-hidden="true"><Menu size={16} strokeWidth={1.5} /></span>
        </button>
      </header>

      <footer className="hud hud-bottom">
        <button className="privacy-trigger" type="button" aria-controls="showcase-privacy" aria-haspopup="dialog" onClick={() => privacy.current?.showModal()}>
          {privacyTitle}
        </button>
        <button type="button" className="discover-trigger" aria-controls="jar-stage" onClick={() => onStep(1)}>
          <span aria-hidden="true"><ChevronDown size={15} strokeWidth={1.5} /></span>
          {italian ? "Scorri per scoprire" : "Scroll to discover"}
        </button>
      </footer>

      <dialog className="hud-dialog menu-drawer" ref={menu} id="showcase-menu" aria-labelledby="menu-title" closedby="any">
        <div className="dialog-content">
          <div className="dialog-heading">
            <h2 id="menu-title">Menu</h2>
            <form method="dialog">
              <button type="submit" className="close-button" aria-label={italian ? "Chiudi menu" : "Close menu"} autoFocus>
                <X size={22} strokeWidth={1.45} aria-hidden="true" />
              </button>
            </form>
          </div>
          <nav aria-label={italian ? "Controlli della vetrina" : "Showcase controls"}>
            <ul className="menu-list">
              <li><button type="button" onClick={() => navigate(onHome)}>{italian ? "Vetrina" : "Showcase"}</button></li>
              <li><button type="button" onClick={() => navigate(() => onStep(-1))}>{italian ? "Vasetto precedente" : "Previous jar"}</button></li>
              <li><button type="button" onClick={() => navigate(() => onStep(1))}>{italian ? "Vasetto successivo" : "Next jar"}</button></li>
              <li className="float-toggle">
                <button type="button" onClick={() => navigate(onToggleFloat)}>
                  {floating ? (italian ? "Metti in pausa" : "Pause floating") : (italian ? "Riprendi" : "Resume floating")}
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </dialog>

      <dialog className="hud-dialog privacy-dialog" ref={privacy} id="showcase-privacy" aria-labelledby="privacy-title" closedby="any">
        <div className="dialog-content">
          <div className="dialog-heading">
            <h2 id="privacy-title">{privacyTitle}</h2>
            <form method="dialog">
              <button type="submit" className="close-button" aria-label={italian ? "Chiudi" : "Close"} autoFocus>
                <X size={22} strokeWidth={1.45} aria-hidden="true" />
              </button>
            </form>
          </div>
          <p>{italian ? "Questa vetrina non usa cookie né strumenti di tracciamento." : "This showcase uses no cookies or tracking."}</p>
        </div>
      </dialog>
    </>
  );
}
