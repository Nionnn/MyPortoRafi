"use client";

import { useId, useRef } from "react";
import { useInView } from "framer-motion";

function BrowserArt() {
  return (
    <g transform="translate(200 125) skewY(-8) translate(-200 -125)">
      <rect className="art-piece" x="98" y="73" width="198" height="131" rx="15" fill="currentColor" fillOpacity=".18" stroke="currentColor" />
      <g className="art-piece">
        <rect x="85" y="51" width="198" height="131" rx="15" fill="#0a2346" stroke="currentColor" />
        <path d="M85 77H283" stroke="currentColor" opacity=".45" />
        {[102,113,124].map(x => <circle key={x} cx={x} cy={64} r="2.7" fill="currentColor" />)}
        <path d="M106 99H171 M106 110H152 M106 121H163" stroke="#dcefff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
        <rect x="104" y="144" width="42" height="12" rx="6" fill="currentColor" />
      </g>
      <g className="art-piece">
        <rect x="194" y="98" width="114" height="76" rx="11" stroke="#93daff" fill="#1769dd" />
        <path className="art-draw" pathLength="1" d="M233 127L222 136L233 145 M257 119L245 153 M269 127L280 136L269 145" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </g>
  );
}

function DataArt() {
  return (
    <g>
      <g className="art-piece" stroke="currentColor" strokeOpacity=".25">
        {[71, 102, 133, 164, 195].map(y => <path key={y} d={`M82 ${y}H318`} />)}
      </g>
      {[36, 67, 54, 86, 75, 103, 120].map((h, index) => (
        <g key={h} transform={`translate(${90 + index * 33} 195)`}>
          <g className="art-bar" style={{ transitionDelay: `${index * 75 + 100}ms` }}>
            <rect width="20" height={h} y={-h} rx="4" fill="currentColor" fillOpacity={0.24 + index * 0.1} />
            <rect width="20" height="6" y={-h} rx="3" fill="#adfff6" />
          </g>
        </g>
      ))}
      <path className="art-draw" strokeWidth="3" pathLength="1" d="M87 139L133 106L166 119L199 87L232 96L265 67L308 47" fill="none" stroke="#b3fffb" strokeLinejoin="round" />
      <g className="art-piece">
        <circle cx="308" cy="47" r="13" fill="currentColor" opacity=".24" />
        <circle cx="308" cy="47" r="5" fill="#dffffc" />
      </g>
    </g>
  );
}

function DesignArt() {
  return (
    <g>
      <g className="art-piece">
        <rect x="91" y="58" width="209" height="131" rx="4" fill="currentColor" fillOpacity=".06" stroke="currentColor" strokeDasharray="4 4" />
        <path d="M91 58L91 173M300 189L300 74" stroke="currentColor" />
        <circle cx="91" cy="58" r="6" fill="#e5d5ff" />
        <circle cx="300" cy="189" r="6" fill="#e5d5ff" />
      </g>
      <path className="art-draw" pathLength="1" d="M91 173C91 58 300 189 300 74" fill="none" stroke="#decdff" strokeWidth="4" />
      <g className="art-piece" fill="#201849" stroke="currentColor" strokeWidth="3">
        <rect x="84" y="166" width="14" height="14" />
        <rect x="293" y="67" width="14" height="14" />
        <rect x="188" y="116" width="15" height="15" />
      </g>
      <g className="art-piece">
        <path d="M203 131L255 155L233 163L225 185Z" fill="currentColor" stroke="white" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </g>
  );
}

const art = [BrowserArt, DataArt, DesignArt];

// Decorative placeholders are replaced automatically when a project has an image.
export default function ProjectArt({ index }: { index: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.18 });
  const pattern = useId();
  const variant = index % art.length;
  const Illustration = art[variant];
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={`project-art art-${variant}`}
      viewBox="0 0 400 250"
      data-active={inView}
    >
      <defs>
        <pattern id={pattern} width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".85" fill="currentColor" opacity=".28" />
        </pattern>
      </defs>
      <rect width="400" height="250" fill={`url(#${pattern})`} />
      <g className="art-object"><Illustration /></g>
      <text x="19" y="30" className="art-number" fill="currentColor">
        {String(index + 1).padStart(2, "0")}
      </text>
    </svg>
  );
}
