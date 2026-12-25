"use client";
import Image from "next/image";
import { type CSSProperties } from "react";
import { useLanguage } from "./language";
import { motion } from "framer-motion";
import { SiFigma,SiHtml5,SiCss,SiJavascript,SiPhp,SiMysql,SiPostgresql,SiOdoo } from "react-icons/si";
import { ArrowDownRight } from "lucide-react";
import type {Content} from "@/data/content";
import SectionHeading from "./section-heading";

const skills = [
  ["Figma",SiFigma,"#ff8274"],["HTML",SiHtml5,"#ff8558"],["CSS",SiCss,"#a99aff"],["JavaScript",SiJavascript,"#f7df1e"],
  ["PHP",SiPhp,"#9aa3f0"],["MySQL",SiMysql,"#f7a84b"],["PostgreSQL",SiPostgresql,"#7dbbff"],["Odoo",SiOdoo,"#dc9ad6"]
] as const;
export default function About({info}:{info:Content["about"]}){
 const {t}=useLanguage();
 return <section className="about-section" id="about">
   <div className="pf-container">
    <div className="bio-grid">
      <motion.figure initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.2}} transition={{duration:.65}} className="bio-figure">
        <div className="photo-mat">
          <div className="print">
            <div className="print-image">
              <Image alt={t("Potret Rafi Ramadhana Bukaryo","Portrait of Rafi Ramadhana Bukaryo")} fill unoptimized src={info.image} className={info.image.includes("rafi-cv")?"archive":""}/>
            </div>
            <figcaption>Rafi Ramadhana B.</figcaption>
          </div>
          <svg className="photo-sketch" viewBox="0 0 118 97" aria-hidden="true"><path d="M111 12C63-9 22 14 31 39s43 11 33-5S15 46 13 87m-9-24 9 26 22-19" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
        </div>
      </motion.figure>
      <div className="bio-copy">
        <SectionHeading number="01" label={t("Profil","Profile")} title={t("Tentang","About")} accent={t("saya.","me.")}/>
        <p className="bio-intro">{info.intro}</p>
        <p className="bio-text">{info.bio}</p>
        <a href="#contact" className="text-cta">{t("Hubungi saya","Get in touch")} <ArrowDownRight size={19}/></a>
      </div>
    </div>
    <div className="skills">
      <h3>{t("Alat & teknologi","Tools & technologies")}</h3>
      <ul>{skills.map(([label,Icon,color],i)=><motion.li key={label} style={{"--tool-color":color} as CSSProperties} whileInView={{opacity:1,y:0}} viewport={{once:true}} initial={{opacity:0,y:10}} transition={{delay:i*.045}}><span className="tool-icon"><Icon aria-hidden/></span>{label}</motion.li>)}</ul>
    </div>
   </div>
 </section>;
}
