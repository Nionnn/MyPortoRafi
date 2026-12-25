export default function RouteMap(){return (
<svg className="map" viewBox="0 0 620 700" preserveAspectRatio="none" fill="none" aria-hidden="true">
<defs>
<pattern id="streets" patternUnits="userSpaceOnUse" width="285" height="246" patternTransform="rotate(-21)">
<rect width="285" height="246" fill="#b2ebd5"/>
<g stroke="#d1f6e7" strokeWidth="4"><path d="M0 30h205V0M0 78h70l50-48m-50 48v168M35 0v78m-35 45h285m-205 45h140v78M0 215h220m-85-185v185M205 0v85l45 38v123M70 168h80m19-138v93M105 78v45m-5 92v31M285 51h-80M0 180h70M255 82h30M18 123v57M180 168v47"/></g>
<g stroke="#e6f8e8" strokeWidth="8"><path d="M0 0v246M285 0v246M0 0h285M0 246h285"/></g>
<g fill="#92d9b5"><rect x="73" y="127" width="58" height="37" rx="3"/><rect x="172" y="34" width="30" height="85" rx="4"/><rect x="23" y="128" width="43" height="48" rx="4"/></g>
</pattern>
</defs>
<path fill="url(#streets)" d="M0 0h620v700H0z"/>
<path stroke="#87dacf" strokeWidth="40" d="M-50 50Q85 26 96 143T188 330T390 472T625 617T681 720"/>
<g stroke="#e9fae6" strokeWidth="12"><path d="M-21 27C91 66 92 283 138 371L320 740M385-14l91 260q12 47 57 82l98 67M-32 198l671 178M-26 608q115-47 262-34t418-104"/></g>
<path fill="#91e4c7" opacity=".36" d="M0 0h620v700H0z"/>
<path className="route" d="M79 524c-78-110 42-214 157-96s312 54 323-65c12-122-122-143-134-104-17 53 106 61 92-88" stroke="#066c5b" strokeWidth="4.5" strokeLinecap="round"/>
<circle cx="79" cy="524" r="32" fill="#07604e" opacity=".13"/><circle cx="79" cy="524" r="14" fill="#0b785c" stroke="#f5fff9" strokeWidth="5"/>
<g transform="translate(517,166) rotate(14)"><path fill="#074c40" d="M0 7C-9-2-36-24-36-45a36 36 0 1 1 72 0C36-24 9-2 0 7Z"/><circle cx="0" cy="-45" r="13.4" fill="#beeeda"/></g>
</svg>
);}
