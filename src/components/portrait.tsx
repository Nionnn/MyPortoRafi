"use client";
import { useLanguage } from "./language";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { CodeXml, Database, Workflow, PanelsTopLeft, Rotate3d } from "lucide-react";
import gsap from "gsap";

import { startOrbit } from "./portrait-orbit";

const interests = [
  { icon: CodeXml, title: "Pengembangan web" },
  { icon: Database, title: "Data & basis data" },
  { icon: Workflow, title: "Analisis sistem" },
  { icon: PanelsTopLeft, title: "UI / UX" },
];

export default function Portrait({ paused }: { paused: boolean }) {
  const {t}=useLanguage();
  const [flipped, setFlipped] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const orbit = useRef<ReturnType<typeof startOrbit> | null>(null);

  useLayoutEffect(() => {
    orbit.current?.pause(paused);
  }, [paused]);

  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tilt = root.querySelector<HTMLElement>(".portrait-tilt")!;
      const x = gsap.quickTo(tilt, "rotationY", { duration: 0.52, ease: "power3.out" });
      const y = gsap.quickTo(tilt, "rotationX", { duration: 0.52, ease: "power3.out" });
      const aim = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || root.closest('[data-paused="true"]')) return;
        const bounds = root.getBoundingClientRect();
        x(18 * ((event.clientX - bounds.left) / bounds.width - 0.5));
        y(-16 * ((event.clientY - bounds.top) / bounds.height - 0.5));
      };
      const reset = () => { x(0); y(0); };
      root.addEventListener("pointermove", aim);
      root.addEventListener("pointerleave", reset);
      orbit.current = startOrbit(root);
      orbit.current.pause(!!root.closest('[data-paused="true"]'));

      return () => {
        root.removeEventListener("pointermove", aim);
        root.removeEventListener("pointerleave", reset);
        orbit.current?.stop();
        orbit.current = null;
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={stage} className="hero-visual">
      <canvas className="orbit orbit-far" aria-hidden="true" />
      <div className="portrait-arrival">
        <div className="portrait-lift">
          <div className="portrait-tilt">
            <button
              type="button"
              className="portrait-button"
              data-flipped={flipped}
              aria-label={flipped
                ? t("Tampilkan foto Rafi","Show Rafi’s photo")
                : t("Balik foto untuk melihat bidang yang saya tekuni","Flip the photo to see my interests")}
              aria-describedby={flipped ? "focus-list" : "profile-name"}
              onClick={() => {
                setFlipped((value) => !value);
                orbit.current?.burst();
              }}
            >
              <span className="portrait-faces">
                <span className="profile-portrait" aria-hidden={flipped}>
                  <Image unoptimized
                    src="/images/profile.jpg"
                    alt="Rafi Ramadhana Bukaryo"
                    fill
                    priority
                    sizes="(max-width: 700px) 94vw, 520px"
                    className="profile-image"
                  />
                  <span className="profile-info" id="profile-name">
                    <span>Rafi Ramadhana Bukaryo</span>
                    <small>{t("Mahasiswa Sistem Informasi","Information Systems student")}</small>
                  </span>
                </span>
                <span className="profile-back" aria-hidden={!flipped}>
                  <span className="back-monogram" aria-hidden="true">R.</span>
                  <span className="back-heading">{t("Fokus saya","My focus")}<span>.</span></span>
                  <span id="focus-list">
                    {interests.map(({ icon: Icon, title },i) => (
                      <span key={title} className="focus-line">
                        <Icon size={19} aria-hidden="true" /> {t(title,["Web development","Data & databases","Systems analysis","UI / UX"][i])}
                      </span>
                    ))}
                  </span>
                  <span className="back-signature">Rafi Ramadhana Bukaryo</span>
                </span>
              </span>
              <span className="flip-hint" aria-hidden="true">
                <Rotate3d size={18} /> {flipped ? t("Foto","Photo") : t("Balik","Flip")}
              </span>
            </button>
          </div>
        </div>
      </div>
      <canvas className="orbit orbit-near" aria-hidden="true" />
    </div>
  );
}
