"use client";

import type {Content} from "@/data/content";
import Portrait from "@/components/portrait";
import { ArrowDown, ArrowDownRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { MotionConfig, motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";

import About from "@/components/about";
import Projects from "@/components/projects";
import Experience from "@/components/experience";
import Certificates from "@/components/certificates";
import Contact from "@/components/contact";
import Navigation from "@/components/navigation";
import WelcomeIntro from "@/components/welcome-intro";
import { useScrollEffects } from "@/components/scroll-effects";
import { LanguageProvider, useLanguage } from "./language";
import { englishContent } from "@/data/english";
import { socialLinks } from "@/data/portfolio";

export default function Home({content,offline=false}:{content:Content;offline?:boolean}) {
  return <LanguageProvider><HomePage content={content} offline={offline}/></LanguageProvider>;
}

function HomePage({content,offline}:{content:Content;offline:boolean}) {
  const {lang,t}=useLanguage();
  const visible=lang==="en"?englishContent(content):content;
  const page = useRef<HTMLElement>(null);
  useScrollEffects(page);
  useEffect(()=>{
    if(offline||!("BroadcastChannel" in window))return;
    const ch=new BroadcastChannel("rafi-site");
    ch.onmessage=()=>{if(!document.querySelector<HTMLFormElement>(".contact-form")?.querySelector("textarea:not(:placeholder-shown),input:not(:placeholder-shown):not([hidden])"))location.reload();};
    return ()=>ch.close();
  },[offline]);
  const [paused, setPaused] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <main ref={page} className="portfolio-page" id="home">
        <WelcomeIntro />
        <Navigation />
        <section className="hero" aria-labelledby="intro" data-paused={paused}>
          <div className="hero-content">
            <p className="hero-label hero-enter">
              {t("Sistem Informasi · UNESA","Information Systems · UNESA")}
            </p>
            <h1 className="hero-title" id="intro" aria-label={t("Halo, saya Rafi.","Hi, I’m Rafi.")}>
              <span className="hero-line"><span className="title-word">{t("Halo,","Hi,")}</span></span>
              <span className="hero-line">
                <span className="title-word">{t("saya","I’m")}</span>{" "}
                <span className="title-word accent">
                Rafi.
                <svg className="name-stroke" viewBox="0 0 240 36" aria-hidden="true">
                  <path d="M5 27Q97 -1 232 12Q166 15 114 30" pathLength="1" />
                </svg>
                </span>
              </span>
            </h1>
            <p className="hero-description hero-enter">
              {t("Saya merancang antarmuka dan membangun aplikasi web. Salah satu proyek saya membantu mahasiswa memilih tempat yang nyaman untuk nugas.", "I design interfaces and build web applications. One of my projects helps students find a comfortable place to study.")}
            </p>
            <div className="hero-actions hero-enter">
              <motion.a
                href="#projects"
                className="btn-primary"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
              >
                {t("Lihat proyek","View projects")} <ArrowUpRight size={18} />
              </motion.a>
              <motion.a
                href="#contact"
                className="btn-secondary"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
              >
                {t("Kirim pesan","Send a message")} <ArrowDownRight size={18} />
              </motion.a>
            </div>
            <div className="social-links hero-enter">
              <span className="social-label">{t("Sosial","Find me on")}</span>
              <div className="social-items">
                {socialLinks.map(({ name, href, icon: Icon }) => (
                  <motion.a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`social-link social-${name.toLowerCase()}`}
                    aria-label={name}
                    data-tooltip={name}
                    whileHover={{ y: -3, scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    <Icon size={19} />
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
          <Portrait paused={paused} />
          <button
            type="button"
            className="motion-toggle"
            aria-label={paused ? t("Putar animasi","Resume animation") : t("Jeda animasi","Pause animation")}
            title={paused ? t("Putar animasi","Resume animation") : t("Jeda animasi","Pause animation")}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <a className="scroll-indicator hero-enter" href="#about">
            <ArrowDown size={16} /> {t("Jelajahi karya","About me")}
          </a>
        </section>
        <About info={visible.about}/>
        <Projects projects={visible.projects} paused={paused}/>
        <Experience experiences={visible.experiences}/>
        <Certificates certificates={visible.certificates}/>
        <Contact offline={offline}/>
      </main>
    </MotionConfig>
  );
}
