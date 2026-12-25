"use client";
import { useLanguage } from "./language";

import SectionHeading from "./section-heading";
import { cardMotion } from "./card-motion";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { experienceLabels } from "@/data/portfolio";
import type { Content } from "@/data/content";
import type { ExperienceType } from "@/data/portfolio";

const labelsEn:Record<ExperienceType,string>={panitia:"Event organising",organisasi:"Organisations",pelatihan:"Training",magang:"Internship",kerja:"Employment",lainnya:"Other"};

type Filter = "all" | ExperienceType;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  ...Object.entries(experienceLabels).map(([key, label]) => ({
    value: key as ExperienceType,
    label,
  })),
];

export default function Experience({experiences}:Pick<Content,"experiences">) {
  const {t}=useLanguage();
  const [filter, setFilter] = useState<Filter>("all");

  const visible =
    filter === "all"
      ? experiences
      : experiences.filter((item) => item.type === filter);

  return (
    <section id="experience" className="pf-section">
      <div className="pf-container">
        <SectionHeading
          number="03"
          label={t("Perjalanan","Journey")}
          title={t("Pengalaman &","Experience &")}
          accent={t("kegiatan.","activities.")}
        />

        <div className="pf-filter" role="group" aria-label={t("Filter pengalaman","Filter experience")}>
          {filters.filter(f=>f.value==="all"||experiences.some(e=>e.type===f.value)).map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              className={`pf-filter-btn ${
                filter === item.value ? "is-active" : ""
              }`}
              onClick={() => setFilter(item.value)}
            >
              {t(item.label,item.value==="all"?"All":labelsEn[item.value])}
            </button>
          ))}
        </div>

        <ol className="pf-timeline">
          <AnimatePresence mode="popLayout">
            {visible.map((item, index) => (
              <motion.li
                key={item.id}
                layout
                className="pf-timeline-item"
                {...cardMotion(index)}
                exit={{ opacity: 0, y: -12 }}
              >
                <span className="pf-timeline-dot" />

                <div className="pf-card pf-timeline-card">
                  <div className="pf-timeline-meta">
                    <span
                      className={`pf-badge pf-badge-${item.type}`}
                    >
                      {t(experienceLabels[item.type],labelsEn[item.type])}
                    </span>

                    <span className="pf-period">{item.period}</span>
                  </div>

                  <div><h3>{item.title}</h3>

                  <p className="pf-timeline-role">
                    {item.role}
                    {item.organization && <span> · {item.organization}</span>}
                  </p></div>

                  <p className="pf-timeline-desc">{item.description}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  );
}
