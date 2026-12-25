"use client";

import Wordmark from "./wordmark";
import { useLanguage } from "./language";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const links = [
  ["about","Tentang saya","About"],
  ["projects","Proyek","Projects"],
  ["experience","Pengalaman","Experience"],
  ["certificates","Sertifikat","Certificates"],
  ["contact","Kontak","Contact"],
] as const;

export default function Navigation() {
  const {lang,setLanguage,t}=useLanguage();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("section[id]");
    let observer: IntersectionObserver | undefined;
    const observeSections = () => {
      observer?.disconnect();
      const visible = new Set<string>();
      const bandTop = Math.round(window.innerHeight * 0.41);
      const bandBottom = window.innerHeight - bandTop - 2;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setActive(links.find(([id]) => visible.has(id))?.[0] ?? "");
      }, { rootMargin: `-${bandTop}px 0px -${bandBottom}px 0px` });
      sections.forEach((section) => observer?.observe(section));
    };
    observeSections();
    window.addEventListener("resize", observeSections);
    return () => {
      window.removeEventListener("resize", observeSections);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <nav
      ref={nav}
      className="navbar"
      aria-label={t("Navigasi utama","Main navigation")}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="nav-inner">
        <a href="#home" className="logo" onClick={() => setOpen(false)}>
          <Wordmark />
        </a>
        <div className="nav-controls">
          <div className="language-switch" role="group" aria-label={t("Bahasa","Language")}>
            <button type="button" lang="id" aria-label="Bahasa Indonesia" aria-pressed={lang==="id"} onClick={()=>setLanguage("id")}>ID</button>
            <button type="button" lang="en" aria-label="English" aria-pressed={lang==="en"} onClick={()=>setLanguage("en")}>EN</button>
          </div>
          <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-label={open ? t("Tutup menu","Close menu") : t("Buka menu","Open menu")}
          aria-expanded={open}
          aria-controls="sections"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
          </button>
        </div>
        <div className={`nav-links${open ? " is-open" : ""}`} id="sections">
          {links.map(([id,idLabel,enLabel]) => {
            return (
              <a
                key={id}
                className="nav-link"
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {t(idLabel,enLabel)}
                {id === "contact" && <ArrowUpRight size={16} />}
              </a>
            );
          })}
        </div>
      </div>
      <div className="reading-progress" aria-hidden="true" />
    </nav>
  );
}
