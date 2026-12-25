"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

const name = "MyPortoRafi";
const turns = [-14, 10, -9, 12, -11, 8, -13, 10, -8, 6, -4];

export default function WelcomeIntro() {
  const splash = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = splash.current;
    const page = element?.parentElement;
    if (!page || !element) return;

    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (window.scrollY > 0 || window.location.hash || navigation?.type === "back_forward") {
      page.dataset.skipWelcome = "";
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const listeners = new AbortController();
    const { signal } = listeners;
    const skip = () => {
      page.dataset.skipWelcome = "";
      listeners.abort();
    };
    window.addEventListener("pointerdown", skip, { passive: true, signal });
    window.addEventListener("wheel", skip, { passive: true, signal });
    window.addEventListener("keydown", skip, { signal });
    window.addEventListener("hashchange", skip, { signal });
    element.addEventListener("animationend", (event) => {
      if (event.target === element && event.animationName === "welcome-away") {
        page.dataset.welcomeDone = "";
        listeners.abort();
      }
    }, { signal });

    return () => listeners.abort();
  }, []);

  return (
    <div ref={splash} className="welcome-splash" aria-hidden="true">
      <div className="welcome-card" lang="en">
        <p className="welcome-caption">Welcome to</p>{" "}
        <p className="welcome-name">
          {[...name].map((letter, index) => (
            <span
              key={index}
              className={index >= 7 ? "welcome-letter is-blue" : "welcome-letter"}
              style={{ "--letter": index, "--turn": `${turns[index]}deg` } as CSSProperties}
            >{letter}</span>
          ))}
        </p>
        <span className="welcome-rule" />
      </div>
    </div>
  );
}
