"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Language } from "@/data/jars";

const storageKey = "sunjar-language";
const languageChanged = "sunjar-language-change";

function readLanguage(): Language {
  try {
    return window.localStorage.getItem(storageKey) === "it" ? "it" : "en";
  } catch {
    return document.documentElement.lang === "it" ? "it" : "en";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(languageChanged, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(languageChanged, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function setLanguage(language: Language) {
  document.documentElement.lang = language;
  try {
    window.localStorage.setItem(storageKey, language);
  } catch {
    // The in-page language still works when the browser blocks storage.
  }
  window.dispatchEvent(new Event(languageChanged));
}

export function useShowcaseLanguage() {
  const language = useSyncExternalStore(subscribe, readLanguage, (): Language => "en");

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return [language, setLanguage] as const;
}

export function LanguageSwitch({ language, onLanguage }: {
  language: Language;
  onLanguage: (language: Language) => void;
}) {
  const italian = language === "it";

  return (
    <div className="language-switch" role="group" aria-label={italian ? "Lingua" : "Language"}>
      <button type="button" lang="it" aria-label="Italiano" aria-pressed={italian} onClick={() => onLanguage("it")}>IT</button>
      <button type="button" lang="en" aria-label="English" aria-pressed={!italian} onClick={() => onLanguage("en")}>EN</button>
    </div>
  );
}
