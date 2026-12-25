"use client";
import { useLanguage } from "./language";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Maximize2 } from "lucide-react";
import type {Content} from "@/data/content";
import { cardMotion } from "./card-motion";
import Gallery from "./gallery";
import SectionHeading from "./section-heading";

export default function Certificates({certificates}:Pick<Content,"certificates">){
  const {t}=useLanguage();
  const [all,setAll]=useState(false);
  const [active, setActive] = useState<number | null>(null);
  return (
    <section id="certificates" className="pf-section">
      <div className="pf-container">
        <SectionHeading number="04" label={t("Pembelajaran","Learning")} title={t("Sertifikat &","Certificates &")} accent={t("pencapaian.","achievements.")} />
        <div className="pf-cert-grid">
          {certificates.slice(0,all?undefined:3).map((cert, index) => (
            <motion.article key={cert.id} className="pf-card pf-cert" {...cardMotion(index)}>
              <div className="pf-cert-thumb">
                <Image unoptimized={cert.image.startsWith("/media/")} src={cert.image} alt="" fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 280px"
                  className="pf-cert-image" />
              </div>
              <div className="pf-cert-body">
                <h3>{cert.title}</h3>
                <p className="pf-cert-issuer">{cert.issuer}</p>
                <button type="button" className="view-link" aria-haspopup="dialog"
                  aria-label={t(`Lihat sertifikat ${cert.title}`,`View certificate ${cert.title}`)} onClick={() => setActive(index)}>
                  <span className="pf-period">{cert.date}</span>
                  <Maximize2 size={15} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
        {certificates.length>3 && <button className="more-certs btn-secondary" aria-expanded={all} onClick={()=>setAll(!all)}>{all?t("Tampilkan lebih sedikit","Show fewer"):t(`Lihat semua ${certificates.length} sertifikat`,`View all ${certificates.length} certificates`)}</button>}
      </div>
      {active !== null && (
        <Gallery label={t("Sertifikat","Certificates")} items={certificates} initial={active} onDismiss={() => setActive(null)} />
      )}
    </section>
  );
}
