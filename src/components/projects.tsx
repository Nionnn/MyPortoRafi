"use client";
import { useLanguage } from "./language";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Maximize2, Search, ChartNoAxesColumn, Gauge, Images } from "lucide-react";
import type { Project } from "@/data/portfolio";
import type {Content} from "@/data/content";
import { cardMotion } from "./card-motion";
import Gallery from "./gallery";
import RouteMap from "./route-map";

const steps = [
  {key:"daftar",icon:Search,label:"Cari tempat",en:"Find a spot",copy:<>Cari nama atau alamat, lalu bandingkan <b>skor tempat belajar</b> dari daftar atau peta.</>,copyEn:<>Search by name or address and compare <b>study spot ratings</b> in the list or on the map.</>},
  {key:"lokasi",icon:ChartNoAxesColumn,label:"Cek skor",en:"See ratings",copy:<>Pada contoh ini, skor internet Kedai Moncer <b>9,5/10</b> dan skor ketenangannya <b>2,6/10</b>.</>,copyEn:<>Kedai Moncer scores <b>9.5/10</b> for internet and <b>2.6/10</b> for quietness.</>},
  {key:"pengukuran",icon:Gauge,label:"Ukur lokasi",en:"Measure",copy:<>Pengguna bisa ikut <b>mengukur kebisingan dan kecepatan internet</b> untuk memperbarui skor.</>,copyEn:<>Users can <b>measure noise and internet speed</b> to help update the ratings.</>},
];
type Open=(p:Project,index:number)=>void;
function Feature({project:p,open,paused}:{project:Project;open:Open;paused:boolean}){
  const {t}=useLanguage();
  const target=useRef<HTMLElement>(null);
  const [selected,setSelected]=useState(1);
  const [manual,setManual]=useState(false);
  const reduce=useReducedMotion();
  const {scrollYProgress}=useScroll({target,offset:["start end","end start"]});
  useMotionValueEvent(scrollYProgress,"change",progress=>{
    if(reduce||manual||paused||window.innerWidth<900)return;
    const next = progress < .35 ? 0 : progress < .65 ? 1 : 2;
    if (next !== selected) setSelected(next);
  });
  const panels=steps.map(s=>p.gallery.findIndex(g=>g.image.endsWith("/"+s.key+".png")));
  const img=p.gallery[panels[selected]];
  return <article className="feature" ref={target} data-paused={paused}>
   <div className="story">
    <div className="brand">
      <svg viewBox="0 0 32 36" aria-hidden><path fill="currentColor" d="M16 1C7 1 1 7.5 1 15c0 7.8 8.7 15.2 15 20 6.3-4.8 15-12.2 15-20C31 7.5 25 1 16 1Z"/><path fill="#090d10" d="M7 10q4-1 8 2v10q-4-3-8-2zm18 0q-4-1-8 2v10q4-3 8-2z"/></svg>
      {p.title}
    </div>
    <h3 className="section-title"><span className="title-word">{t("Wi-Fi","Fast")}</span>{" "}<span className="title-word">{t("kencang,","Wi-Fi,")}</span><br/><em><span className="title-word">{t("tapi","but")}</span>{" "}<span className="title-word">{t("berisik.","noisy.")}</span></em></h3>
    <p className="story-intro">{t("Masih enak buat nugas?","Still a good place to study?")} {p.description}</p>
    <div className="story-tabs" role="group" aria-label={t("Tampilan NugasSpot","NugasSpot screens")}>{steps.map(({label,en,icon:Icon},i)=>
      <button key={label} type="button" aria-pressed={selected===i} onClick={()=>{setSelected(i);setManual(true);}}>
       <Icon size={17}/>{t(label,en)}
      </button>)}</div>
    <div className="story-caption">
      {steps.map((step,i) => (
        <p key={step.key} data-active={i===selected} aria-hidden={i!==selected}>{t(step.copy,step.copyEn)}</p>
      ))}
    </div>
    <div className="project-actions">
      <button type="button" className="text-cta" onClick={()=>open(p,panels[selected])}><Images size={17}/> {t(`Galeri · ${p.gallery.length} gambar`,`Gallery · ${p.gallery.length} images`)}</button>
      {p.link&&<a className="text-cta" href={p.link} target="_blank" rel="noopener noreferrer">{t("Buka proyek","Open project")} <ArrowUpRight size={17}/></a>}
    </div>
   </div>
   <motion.button type="button" aria-haspopup="dialog" aria-label={t("Perbesar "+img.title,"Enlarge "+img.title)} onClick={()=>open(p,panels[selected])} className="map-stage"
    initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} transition={{duration:.5,ease:[.22,1,.36,1]}} viewport={{once:true}}>
     <RouteMap/>
     <span className="device">
      <span className="screen">
        {steps.map((step,i) => (
          <Image key={step.key} fill unoptimized
            src={`/projects/nugasspot/display/${step.key}.webp`}
            alt="" data-active={i===selected}/>
        ))}
      </span>
     </span>
     <span className="expand"><Maximize2 size={19}/></span>
   </motion.button>
  </article>;
}

export default function Projects({projects,paused}:Pick<Content,"projects">&{paused:boolean}){
  const {t}=useLanguage();
  const [active,setActive]=useState<{p:Project;index:number}|null>(null);
  const open:Open=(p,index)=>setActive({p,index});
  const main=projects.find(p=>p.id==="nugasspot"&&steps.every(s=>p.gallery.some(g=>g.image.endsWith("/"+s.key+".png"))));
  const illustrated=projects.filter(p=>p!==main&&p.gallery.length);
  const studies=projects.filter(p=>!p.gallery.length);
  return <section id="projects" className="pf-section"><div className="pf-container">
    <div className="work-head">
      <h2 className="section-label"><span className="section-number">02</span> {t("Proyek pilihan","Selected projects")}</h2>
      {main&&<span>{main.field} &nbsp; / &nbsp; {main.year}</span>}
    </div>
    {main&&<Feature project={main} open={open} paused={paused}/>}
    <div className="work-grid">
      {illustrated.map((p,i)=><motion.article className="work-detail" key={p.id} {...cardMotion(i)}>
        <button className={"pf-project-thumb art-"+p.id} aria-haspopup="dialog" aria-label={t("Lihat galeri "+p.title,"View gallery for "+p.title)} onClick={()=>open(p,0)}>
          <span className="pf-mockup"><Image alt={p.title} src={p.gallery[0].image} fill unoptimized sizes="(max-width:700px) 92vw, 540px"/></span>
        </button>
        <div className="work-meta">{p.field} · {p.year}</div>
        <h3><button className="work-link" onClick={()=>open(p,0)}>{p.title}<ArrowUpRight/></button></h3>
        <p>{p.description}</p>
        {!!p.tags.length&&<div className="work-tags">{p.tags.join("  /  ")}</div>}
        <div className="project-actions">
          <button className="text-cta" onClick={()=>open(p,0)}><Images size={16}/> {t(`Lihat ${p.gallery.length} gambar`,`View ${p.gallery.length} images`)}</button>
          {p.link&&<a className="text-cta" href={p.link} target="_blank" rel="noopener noreferrer">{t("Buka proyek","Open project")} <ArrowUpRight size={17}/></a>}
        </div>
      </motion.article>)}
    </div>
    {studies.map(p=><article className="study" key={p.id}>
      <div><div className="work-meta">{p.field} · {p.year}</div><h3>{p.title}</h3></div>
      <div><p>{p.description}</p>{p.link&&<a href={p.link} className="text-cta" target="_blank" rel="noopener noreferrer">{t("Buka proyek","Open project")} <ArrowUpRight size={16}/></a>}</div>
      <div className="work-tags">{p.tags.join(" / ")}</div>
    </article>)}
   </div>
   {active&&<Gallery label={active.p.title} items={active.p.gallery} initial={active.index} onDismiss={()=>setActive(null)}/>}
  </section>;
}
