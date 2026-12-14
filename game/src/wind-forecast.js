// UPDRAFT! — the 3-turn wind forecast is the plan; altitude is the weapon.
export const WIND_FORECAST_TURNS = 3;
export const ALTITUDE_LEVELS = 5;
export const DROP_DAMAGE_PER_LEVEL = 6;
export const WINDS_8 = [
  { id: "thermal", name: "THERMAL", icon: "▲", color: "#1d7fd1", text: "+1 altitude", selfAlt: 1 },
  { id: "downdraft", name: "DOWNDRAFT", icon: "▼", color: "#7a4fd0", text: "-1 altitude", selfAlt: -1 },
  { id: "calm", name: "CALM", icon: "●", color: "#5b8a72", text: "steady skies", calm: 1 },
  { id: "tailwind", name: "TAILWIND", icon: "≫", color: "#0e9594", text: "draw 1 card", draw: 1 },
  { id: "crosswind", name: "CROSSWIND", icon: "⇄", color: "#c96a1b", text: "foes shift 1", foeAlt: 1 },
  { id: "stormlift", name: "STORM LIFT", icon: "⚡", color: "#b8860b", text: "+2 alt, take 2", selfAlt: 2, selfHurt: 2 },
  { id: "rainveil", name: "RAIN VEIL", icon: "☂", color: "#3a6ea5", text: "gain 6 Block", block: 6 },
  { id: "golden", name: "GOLDEN CURRENT", icon: "✦", color: "#d4a017", text: "alt 4+: +1 Energy", energyIfHigh: 1 },
];
export const windById = (id) => WINDS_8.find((w) => w.id === id);
export function rollForecast(rng, turns = WIND_FORECAST_TURNS) {
  const out = [];
  while (out.length < turns) {
    const w = WINDS_8[Math.floor(rng() * WINDS_8.length)].id;
    if (out[out.length - 1] !== w) out.push(w);
  }
  return out;
}
export function advanceForecast(forecast, rng) {
  const next = forecast.slice(1);
  let w;
  do { w = WINDS_8[Math.floor(rng() * WINDS_8.length)].id; } while (w === next[next.length - 1]);
  next.push(w);
  return next;
}
export const clampAltitude = (a) => Math.max(1, Math.min(ALTITUDE_LEVELS, a));
