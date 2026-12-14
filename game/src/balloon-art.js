// Hand-drawn vector balloons: striped envelope, rigging, basket, captain, silhouette tool.
const TOOLS = {
  none: "",
  kite: '<path d="M150 18 L172 48 L150 86 L128 48 Z" fill="#f4d35e" stroke="#333" stroke-width="3"/><path d="M150 86 q-8 22 6 34" fill="none" stroke="#333" stroke-width="3"/>',
  beak: '<path d="M118 34 L196 58 L120 76 Z" fill="#f39c12" stroke="#333" stroke-width="3"/><circle cx="112" cy="46" r="7" fill="#222"/>',
  hat: '<path d="M104 52 h92 l-14 -26 h-64 Z" fill="#e9c46a" stroke="#333" stroke-width="3"/>',
  hive: '<ellipse cx="150" cy="56" rx="34" ry="40" fill="#f4d35e" stroke="#333" stroke-width="3"/><path d="M118 42 h64 M116 60 h68 M122 78 h56" stroke="#b8860b" stroke-width="5"/>',
  sail: '<path d="M150 8 L150 96 L204 96 Z" fill="#ecf0f1" stroke="#333" stroke-width="3"/>',
  bell: '<path d="M124 84 q0-48 26-56 q26 8 26 56 l10 14 h-72 Z" fill="#f4d35e" stroke="#333" stroke-width="3"/><circle cx="150" cy="106" r="9" fill="#b8860b"/>',
  windmill: '<g stroke="#5d4037" stroke-width="7"><path d="M150 52 L150 4 M150 52 L198 52 M150 52 L150 100 M150 52 L102 52"/></g><circle cx="150" cy="52" r="11" fill="#8d6e63"/>',
  scythe: '<path d="M112 100 Q150 10 212 22 Q160 44 132 104 Z" fill="#cfd8dc" stroke="#333" stroke-width="3"/>',
  tollgate: '<rect x="104" y="26" width="92" height="18" rx="6" fill="#f4d35e" stroke="#333" stroke-width="3"/><path d="M118 44 v52 M182 44 v52" stroke="#333" stroke-width="7"/>',
  umbrella: '<path d="M96 66 Q150 2 204 66 Q176 50 150 66 Q124 50 96 66Z" fill="#c39bd3" stroke="#333" stroke-width="3"/><path d="M150 66 v34 q0 14 -16 10" fill="none" stroke="#333" stroke-width="4"/>',
  propeller: '<ellipse cx="150" cy="52" rx="14" ry="48" fill="#a1887f" stroke="#333" stroke-width="3"/><ellipse cx="150" cy="52" rx="48" ry="14" fill="#bcaaa4" stroke="#333" stroke-width="3"/>',
  lantern: '<rect x="126" y="22" width="48" height="66" rx="14" fill="#f9e79f" stroke="#333" stroke-width="3"/><circle cx="150" cy="55" r="13" fill="#f39c12"/>',
  net: '<g stroke="#2e6f8e" stroke-width="3" fill="none"><circle cx="150" cy="56" r="42"/><path d="M108 56 h84 M150 14 v84 M122 24 q28 32 56 0 M122 88 q28-32 56 0"/></g>',
  chimney: '<rect x="128" y="14" width="44" height="82" fill="#8d6e63" stroke="#333" stroke-width="3"/><circle cx="150" cy="6" r="12" fill="#eceff1" opacity=".85"/>',
  anchor: '<g stroke="#37474f" stroke-width="8" fill="none"><circle cx="150" cy="22" r="11"/><path d="M150 33 v62 M112 66 q6 34 38 34 q32 0 38-34 M104 58 l8 14 l14-6 M196 58 l-8 14 l-14-6"/></g>',
  crook: '<path d="M150 104 V34 q0-26 26-24 q22 2 18 24" fill="none" stroke="#6d4c41" stroke-width="8"/>',
  mirror: '<ellipse cx="150" cy="52" rx="36" ry="46" fill="#d6eaf8" stroke="#7d6608" stroke-width="6"/><path d="M132 78 L168 28" stroke="#fff" stroke-width="7"/>',
  trumpet: '<path d="M104 66 h58 l42-28 v56 l-42-28 h-58 Z" fill="#f4d35e" stroke="#333" stroke-width="3"/>',
  bow: '<path d="M122 8 Q196 54 122 102" fill="none" stroke="#6d4c41" stroke-width="7"/><path d="M122 8 L196 54 L122 102" fill="none" stroke="#333" stroke-width="3"/>',
  eel: '<path d="M100 78 Q140 20 176 62 Q202 92 214 44" fill="none" stroke="#f7dc6f" stroke-width="13" stroke-linecap="round"/>',
  mitre: '<path d="M150 6 L190 92 h-80 Z" fill="#f8f9f9" stroke="#5dade2" stroke-width="4"/><path d="M150 30 v44 M132 48 h36" stroke="#5dade2" stroke-width="6"/>',
  torch: '<path d="M150 8 q30 34 8 58 q-8 10-16 0 q-20-26 8-58Z" fill="#f39c12" stroke="#c0392b" stroke-width="3"/><rect x="142" y="66" width="16" height="38" fill="#6d4c41"/>',
  veil: '<path d="M108 16 q42-14 84 0 l10 84 q-52-20-104 0 Z" fill="#d2b4de" opacity=".8" stroke="#6c3483" stroke-width="3"/>',
  lance: '<path d="M96 100 L196 12 l10 4 l-78 92 Z" fill="#cfd8dc" stroke="#333" stroke-width="3"/><path d="M168 34 l34-8 l-14 30 Z" fill="#c0392b"/>',
  ledger: '<rect x="112" y="18" width="76" height="84" rx="8" fill="#fdfefe" stroke="#922b21" stroke-width="5"/><path d="M126 42 h48 M126 62 h48 M126 82 h32" stroke="#922b21" stroke-width="5"/>',
  fin: '<path d="M104 92 Q150 6 206 84 Q156 66 104 92Z" fill="#2e86c1" stroke="#154360" stroke-width="3"/>',
  airship: '<ellipse cx="150" cy="52" rx="72" ry="34" fill="#aeb6bf" stroke="#333" stroke-width="3"/><path d="M206 30 l26-16 v76 l-26-16Z" fill="#c0392b" stroke="#333" stroke-width="3"/>',
  ceiling: '<rect x="92" y="18" width="116" height="20" fill="#5d6d7e" stroke="#222" stroke-width="3"/><path d="M104 38 v22 M150 38 v22 M196 38 v22" stroke="#222" stroke-width="6"/>',
  dragon: '<path d="M96 74 Q120 18 168 30 L214 14 L196 48 Q222 66 196 92 Q140 112 96 74Z" fill="#c0392b" stroke="#641e16" stroke-width="3"/><circle cx="178" cy="44" r="6" fill="#f9e79f"/>',
  crown: '<path d="M104 88 L96 34 L132 62 L150 22 L168 62 L204 34 L196 88 Z" fill="#f4d35e" stroke="#7d6608" stroke-width="4"/>',
  sack: '<path d="M122 34 q28-16 56 0 l12 58 q-40 20-80 0 Z" fill="#a67c52" stroke="#333" stroke-width="3"/><path d="M122 34 q28 14 56 0" fill="none" stroke="#333" stroke-width="4"/>',
};
export function balloonSVG({ hue = "#c0392b", tool = "sack", player = false, boss = false }) {
  const stripes = player
    ? ["#c0392b", "#fdf3e0", "#c0392b", "#fdf3e0", "#c0392b"]
    : [hue, "#f4ead5", hue, "#f4ead5", hue];
  const paths = stripes.map((c, i) =>
    `<path d="M${62 + i * 38} 22 Q${82 + i * 38} 118 ${118 + i * 16} 150 L${134 + i * 16} 150 Q${100 + i * 38} 118 ${100 + i * 38} 22 Q${81 + i * 38} 8 ${62 + i * 38} 22Z" fill="${c}"/>`).join("");
  return `<svg viewBox="0 0 300 250" class="balloon-svg" aria-hidden="true">
    <ellipse cx="150" cy="238" rx="62" ry="10" fill="rgba(40,60,40,.18)"/>
    <clipPath id="env-${tool}-${player ? "p" : "f"}"><ellipse cx="150" cy="82" rx="94" ry="76"/></clipPath>
    <g clip-path="url(#env-${tool}-${player ? "p" : "f"})">${paths}
      <ellipse cx="112" cy="48" rx="34" ry="20" fill="rgba(255,255,255,.35)"/></g>
    <ellipse cx="150" cy="82" rx="94" ry="76" fill="none" stroke="rgba(60,35,20,.55)" stroke-width="4"/>
    <g transform="translate(0,-4) scale(.8) translate(38,2)">${tool in TOOLS ? TOOLS[tool] : TOOLS.sack}</g>
    <path d="M96 138 L128 196 M204 138 L172 196 M150 156 L150 196" stroke="#6d4c41" stroke-width="4"/>
    <circle cx="150" cy="184" r="17" fill="#f2c79b" stroke="#7b4a2b" stroke-width="3"/>
    <path d="M132 178 q18-20 36 0 l4-12 h-44Z" fill="${player ? "#1d7fd1" : "#4a2c6d"}"/>
    <circle cx="143" cy="184" r="2.6" fill="#222"/><circle cx="157" cy="184" r="2.6" fill="#222"/>
    <path d="M143 193 q7 5 14 0" fill="none" stroke="#7b4a2b" stroke-width="3"/>
    <path d="M116 196 h68 l-8 42 h-52Z" fill="#a9713f" stroke="#6d4c41" stroke-width="4"/>
    <path d="M120 210 h60 M124 224 h52" stroke="#6d4c41" stroke-width="4"/>
    ${boss ? '<path d="M104 24 l14-18 16 14 16-22 16 22 16-14 14 18Z" fill="#f4d35e" stroke="#7d6608" stroke-width="3"/>' : ""}
  </svg>`;
}
export function cardIconSVG(icon) {
  return `<span class="card-icon">${icon}</span>`;
}
