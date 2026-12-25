"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function useScrollEffects(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = ref.current;
    if (!page) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        lerp: 0.165,
        syncTouch: false,
        anchors: {
          duration: 0.68,
          easing: (t) => 1 - (1 - t) ** 3,
        },
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      const update = () => ScrollTrigger.update();
      const offScroll = lenis.on("scroll", update);
      gsap.ticker.add(tick);

      for (const title of page.querySelectorAll<HTMLElement>(".section-title")) {
        gsap.from(title.querySelectorAll(".title-word"), {
          opacity: 0,
          y: 16,
          duration: 0.52,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: title,
            start: "clamp(top 92%)",
            once: true,
          },
        });
      }

      // Filter dan galeri sertifikat bisa mengubah tinggi halaman.
      // Ukur ulang setelah perubahan selesai agar scroll tidak terputus.
      let refreshTimer: ReturnType<typeof setTimeout> | undefined;
      const resize = new ResizeObserver(() => {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => ScrollTrigger.refresh(true), 180);
      });
      resize.observe(page);

      return () => {
        clearTimeout(refreshTimer);
        resize.disconnect();
        gsap.ticker.remove(tick);
        offScroll();
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, [ref]);
}
