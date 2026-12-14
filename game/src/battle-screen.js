// Screens: battle with altitude lanes, forecast chips, map, shop, reward, event, end.
import { cardDef, previewExactDamage, canPlay, cardCost, intentText, intentDamage } from "./altitude-combat.js";
import { cardText } from "./cards-84.js";
import { windById } from "./wind-forecast.js";
import { relicByName } from "./relics-32.js";
import { balloonSVG } from "./balloon-art.js";
import { ACTS_3 } from "./regatta-map.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const altY = (alt) => 132 - alt * 26; // painted sprites still sit at their true altitude lane
export const PAINTED_CARD_ART_18 = 18; // 18 paintings shared by families, never claimed as 84 unique arts
const CARD_ART = { Burner:0, "Grand Anvil":1, "Grapple Line":2, "Canvas Shield":3, "Tailwind Letter":4,
  Harpoon:5, "Weather Vane":6, Barometer:6, "Mail Crate":7, "Anchor Chain":9, "Anchor Brake":9,
  "Bell Clapper":10, "Kite Sail":11, "Tow Kite":11, "Storm Bargain":12, "Sandbag Drop":13,
  "Dump Ballast":13, "Seed Sack":13, "Propeller Gust":14, "Gust Fan":14, "Signal Flare":15,
  "Storm Shutters":16, "Iron Basket":16, "Golden Hour":17, Postmaster:17, "The Whole Postbag":17 };
function artFor(card) {
  const base = card.name.replace(/\+$/, "");
  if (CARD_ART[base] != null) return CARD_ART[base];
  if (card.fx.p) return [1,7,9,10,13][base.length % 5];
  if (card.fx.b) return [3,16,8][base.length % 3];
  if (card.fx.d) return [5,12,14,2][base.length % 4];
  if (card.fx.shift || card.fx.setWind || card.fx.windBlock || card.fx.windDraw) return [6,12,17][base.length % 3];
  if (card.fx.dr || card.fx.e) return [4,15,17][base.length % 3];
  if (card.fx.f) return [2,11,14][base.length % 3];
  if (card.fx.a) return [0,11,13,15][base.length % 4];
  return 8;
}
export const PAINTED_BALLOONS_8 = 8;
function spriteFor(foe) {
  if (foe.tool === "dragon" || foe.name.includes("Dragon")) return "dragon";
  if (foe.tool === "windmill" || foe.tool === "propeller") return "windmill";
  if (foe.tool === "anchor") return "anchor-giant";
  if (foe.tool === "kite" || foe.tool === "sail") return "kite-corsair";
  if (foe.tool === "crown" || foe.name.includes("Forecast")) return "forecast-queen";
  if (foe.boss || foe.tool === "mirror" || foe.tool === "tollgate") return "regent";
  return "duellist";
}
const foeX = (b, i) => b.foes.length === 1 ? 800 : i === 0 ? 680 : 985;
const foeSize = (b, foe) => foe.boss ? 272 : b.foes.length === 1 ? 250 : 205;
const spriteImg = (name, alt, cls="") => `<img class="painted-sprite ${cls}" src="assets/${name}.webp" alt="${esc(alt)}">`;
const NODE_ICON = { battle: "✦", elite: "◆", boss: "♛", shop: "⬢", rest: "☼", event: "?" };

export function topBar(run, extra = "") {
  const node = run.nodeId ? run.map.flat(2).find((n) => n.id === run.nodeId) : null;
  const act = node ? node.act : run.act, floor = node ? node.floor + 1 : 1;
  return `<div class="topbar">
    <span class="logo">UPDRAFT!</span>
    <span class="chip">ACT ${act}/3 · FLOOR ${floor}/9</span>
    <span class="chip hp">♥ ${run.hp}/${run.maxhp}</span>
    <span class="chip gold">● ${run.gold} gold</span>
    <span class="chip">DECK ${run.deck.length}</span>
    <span class="relics">${run.relics.slice(-6).map((r) => `<span class="relic" title="${esc(r)}: ${esc(relicByName(r).text)}">◆</span>`).join("")}</span>
    ${extra}
    <button data-action="overlay" data-v="map">MAP</button>
    <button data-action="overlay" data-v="deck">DECK</button>
    <button data-action="overlay" data-v="help">HELP</button>
    <button data-action="mute">${run.muted ? "🔇" : "🔊"}</button>
  </div>`;
}

export function forecastChips(b) {
  const labels = ["NOW", "NEXT", "THEN"];
  return `<div class="forecast">${b.forecast.map((id, i) => {
    const w = windById(id);
    return `<div class="wind-chip ${i === 0 ? "now" : ""}" style="border-color:${w.color}">
      <small>${labels[i]}</small><b style="color:${w.color}">${w.icon} ${w.name}</b><span>${w.text}</span></div>`;
  }).join("")}</div>`;
}

function foeView(run, b, foe, i, selectedFoe) {
  const x = foeX(b, i), size = foeSize(b, foe);
  const intent = intentText(run, b, foe);
  const danger = intent.startsWith("ATTACK");
  const struck = b.impact && b.impact.foeIndex === i;
  return `<div class="fighter foe ${selectedFoe === i ? "targeted" : ""} ${struck ? "struck" : ""}" data-action="foe" data-v="${i}"
      style="left:${x}px;top:${altY(foe.alt)}px;width:${size}px" title="Click to target">
    <div class="foe-label">${foe.boss ? '<span class="boss-tag">BOSS</span>' : ""}<b>${esc(foe.name)}</b>
      <span class="foe-hp">♥ ${Math.max(0, foe.hp)}/${foe.maxhp}${foe.block ? ` · 🛡 ${foe.block}` : ""}${foe.vuln ? ` · VULN ${foe.vuln}` : ""}${foe.weak ? ` · WEAK ${foe.weak}` : ""}</span>
      <span class="intent ${danger ? "danger" : "move"}">${danger ? "⚔" : "➤"} ${intent}</span>
      ${foe.ruleText ? `<span class="boss-rule">${esc(foe.ruleText)}</span>` : ""}
    </div>
    ${spriteImg(spriteFor(foe), foe.name, "foe-sprite tool-"+foe.tool)}
    <span class="alt-badge">${foe.alt}</span>
  </div>`;
}

export function cardView(run, b, inst, i, selected, foe) {
  const card = cardDef(inst);
  const cost = b ? cardCost(run, b, inst) : card.cost;
  const over = foe && b ? b.playerAlt - foe.alt : 0;
  const reason = b ? canPlay(run, b, inst, foe) : null;
  const pv = b && foe && (card.fx.p || card.fx.d) ? previewExactDamage(run, b, inst, foe) : null;
  const kindClass = card.kind.toLowerCase();
  return `<button class="card ${kindClass} ${selected ? "selected" : ""} ${reason ? "unplayable" : ""}"
      data-action="card" data-v="${i}" title="${esc(cardText(card, { over, str: b ? b.str : 0 }))}">
    <span class="cost">${cost}</span><span class="card-kind">${card.kind}</span>
    <span class="card-art" style="background-image:url(assets/card-${artFor(card)}.jpg)"></span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-text">${esc(cardText(card, { over, str: b ? b.str : 0 }))}</span>
    ${pv && card.fx.p ? `<span class="card-drop">DROP ${pv.per}!</span>` : ""}
    ${reason && reason !== "Pick a living foe" && reason !== "Pick a target below you" ? `<span class="card-why">${esc(reason)}</span>` : ""}
    <span class="card-key">${i + 1}</span>
  </button>`;
}

// The resolved DROP itself: basket to gondola, with the engine's exact number.
function impactView(b) {
  const hit = b.impact, foe = hit && b.foes[hit.foeIndex];
  if (!hit || !foe) return "";
  const sx = 252, sy = altY(hit.fromAlt) + 292;
  const tx = foeX(b, hit.foeIndex) + foeSize(b, foe) / 2, ty = altY(hit.toAlt) + 306;
  const arc = `M ${sx} ${sy} C ${sx + 210} ${sy - 58}, ${tx - 230} ${ty - 128}, ${tx} ${ty}`;
  const shards = [[-72,-48],[-38,-78],[8,-88],[52,-66],[78,-24],[64,28],[-58,34]]
    .map(([x,y]) => `<path d="M ${tx} ${ty} L ${tx+x} ${ty+y}"/>`).join("");
  return `<svg class="impact-layer" viewBox="0 0 1280 462" aria-hidden="true">
      <path class="impact-shadow" d="${arc}"/><path class="impact-trail" d="${arc}"/>
      <g class="impact-shards">${shards}</g>
      <circle class="impact-ring" cx="${tx}" cy="${ty}" r="58"/>
      <circle class="impact-core" cx="${tx}" cy="${ty}" r="25"/>
    </svg>
    <div class="impact-anvil" style="left:${tx - 89}px;top:${ty - 86}px"></div>
    <div class="drop-payoff resolved" style="left:${Math.max(330, tx - 390)}px;top:${Math.max(176, ty - 112)}px">
      <div class="drop-big">DROP ${hit.amount}!</div>
      <div class="drop-sub">${hit.over} LEVEL${hit.over > 1 ? "S" : ""} ABOVE · ${hit.hpLoss} HP</div>
    </div>`;
}
function previewTrail(b, foe, foeIndex) {
  const sx = 252, sy = altY(b.playerAlt) + 292;
  const tx = foeX(b, foeIndex) + foeSize(b, foe) / 2, ty = altY(foe.alt) + 306;
  return `<svg class="impact-layer" viewBox="0 0 1280 462" aria-hidden="true">
    <path class="impact-trail preview" d="M ${sx} ${sy} C ${sx+210} ${sy-58}, ${tx-230} ${ty-128}, ${tx} ${ty}"/>
    <circle class="impact-ring" cx="${tx}" cy="${ty}" r="34"/></svg>`;
}

export function battleScreen(run, selCard, selFoe) {
  const b = run.battle;
  const foe = b.foes[selFoe] && b.foes[selFoe].hp > 0 ? b.foes[selFoe] : b.foes.find((f) => f.hp > 0);
  const incoming = b.foes.filter((f) => f.hp > 0).reduce((s, f) => s + intentDamage(run, b, f), 0);
  const lose = Math.max(0, incoming - b.block);
  const sel = selCard != null ? b.hand[selCard] : null;
  const selDef = sel ? cardDef(sel) : null;
  const selPv = sel && foe && (selDef.fx.p || selDef.fx.d) ? previewExactDamage(run, b, sel, foe) : null;
  const lanes = [5, 4, 3, 2, 1].map((a) =>
    `<div class="lane" style="top:${altY(a) + 326}px"><span>${a}</span></div>`).join("");
  return `${topBar(run)}
  <div class="sky act-${run.act} ${run.act === 3 && b.foes.some((f) => f.boss) ? "storm-boss" : ""}">
    <div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>
    ${lanes}${forecastChips(b)}<div class="content-seal">84 CARDS · 32 RELICS · 30 FOES · 9 BOSSES</div>
    <div class="fighter player" style="left:48px;top:${altY(b.playerAlt)}px;width:228px">
      <div class="foe-label"><b>YOU · ALT ${b.playerAlt}</b>
        <span class="foe-hp">♥ ${run.hp}/${run.maxhp}${b.block ? ` · 🛡 ${b.block}` : ""}${b.str ? ` · STR +${b.str}` : ""}</span></div>
      ${spriteImg("player", "Dawn regatta pilot", "player-sprite")}
      <span class="alt-badge player-alt">${b.playerAlt}</span>
    </div>
    ${b.foes.map((f, i) => f.hp > 0 ? foeView(run, b, f, i, selFoe) : "").join("")}
    ${b.impact ? impactView(b) : selPv && selDef.fx.p && selPv.over > 0 ? previewTrail(b, foe, b.foes.indexOf(foe)) : ""}
    <div class="fields"></div>
  </div>
  <div class="decision">INCOMING ${incoming} · BLOCK ${b.block} · LOSE ${lose} HP
    ${selPv ? `&nbsp;&nbsp;|&nbsp;&nbsp;${esc(selDef.name).toUpperCase()} ${selDef.fx.p ? `${selDef.fx.p} + ${selPv.over * 6} HEIGHT = ${selPv.per}` : selPv.per} → ${selPv.hpLoss} HP` : ""}
    ${run.message ? `&nbsp;&nbsp;|&nbsp;&nbsp;${esc(run.message)}` : ""}
  </div>
  <div class="hand-row">
    <div class="energy"><b>${b.energy}/${b.maxEnergy}</b><small>ENERGY</small></div>
    <div class="pile">DRAW<br><b>${b.drawPile.length}</b></div>
    <div class="hand">${b.hand.map((inst, i) => cardView(run, b, inst, i, i === selCard, foe)).join("")}</div>
    <div class="pile">DISCARD<br><b>${b.discard.length}</b></div>
    <button class="end-turn" data-action="end-turn">END<br>TURN</button>
  </div>`;
}

// Real map edges as layered curved sky-rails: iron bed, brass rail, lit crown.
function mapRoutes(floors, avail, run) {
  const byId = new Map(floors.flat().map((n) => [n.id, n]));
  const at = (n) => [65 + n.floor * 130.7, 106 + n.lane * 124];
  let beds = "", rails = "", lights = "", rivets = "";
  for (const n of floors.flat()) for (const id of n.next) {
    const m = byId.get(id); if (!m) continue;
    const [x1,y1] = at(n), [x2,y2] = at(m);
    const d = `M ${x1} ${y1} C ${x1+48} ${y1-38}, ${x2-48} ${y2-38}, ${x2} ${y2}`;
    const live = run.nodeId === n.id && avail.has(id), done = n.done && m.done;
    const cls = live ? "live" : done ? "done" : "";
    beds += `<path class="rail-bed ${cls}" d="${d}"/>`;
    rails += `<path class="rail-brass ${cls}" d="${d}"/>`;
    lights += `<path class="rail-light ${cls}" d="${d}"/>`;
    rivets += `<circle class="rail-rivet" cx="${(x1+x2)/2}" cy="${(y1+y2)/2 - 9}" r="5"/>`;
  }
  return `<svg class="map-routes" viewBox="0 0 1176 442" preserveAspectRatio="none" aria-hidden="true">${beds}${rails}${lights}${rivets}</svg>`;
}

export function mapScreen(run, choosing) {
  const act = run.act;
  const floors = run.map[act - 1];
  const avail = new Set(choosing ? (run.available || floors[0].map((n) => n.id)) : []);
  const cols = floors.map((nodes, fi) => `<div class="map-col"><small>F${fi + 1}</small>${[0, 1, 2].map((lane) => {
    const n = nodes.find((x) => x.lane === lane);
    if (!n) return `<span class="map-gap"></span>`;
    const here = run.nodeId === n.id;
    return `<button class="map-node ${n.type} ${n.done ? "done" : ""} ${here ? "here" : ""} ${avail.has(n.id) ? "avail" : ""}"
      ${avail.has(n.id) ? `data-action="node" data-v="${n.id}"` : "disabled"} title="${n.type}">
      ${NODE_ICON[n.type]}<small>${n.type.toUpperCase()}</small></button>`;
  }).join("")}</div>`).join("");
  return `${topBar(run)}
  <div class="panel map-panel">
    <h1>ACT ${act}/3 — ${ACTS_3[act - 1]}</h1>
    <p class="map-sub">27 floors · 3 acts · the road ends at the Storm Crown ♛ &nbsp;|&nbsp;
      ${ACTS_3.map((a, i) => `<b class="${i + 1 === act ? "act-now" : ""}">${i + 1}. ${a}</b>`).join(" → ")}</p>
    <div class="map-grid">${mapRoutes(floors, avail, run)}${cols}</div>
    <p class="hint">${choosing ? "Choose your next room — ✦ battle · ◆ elite (relic) · ⬢ shop · ☼ rest · ? event · ♛ boss" : "Your road so far. Press M or MAP to close."}</p>
    ${choosing ? "" : `<button class="big-btn" data-action="close-overlay">BACK</button>`}
  </div>`;
}

export function rewardScreen(run) {
  const r = run.reward;
  return `${topBar(run)}<div class="panel">
    <h1>${esc(r.title)}</h1><p class="map-sub">${esc(r.sub)}</p>
    <div class="choice-row">${r.cards.map((name, i) => {
      const inst = { name, up: false };
      return `<div class="choice">${cardView(run, null, inst, i, false, null)}
        <button class="big-btn" data-action="reward-card" data-v="${i}">TAKE</button></div>`;
    }).join("")}</div>
    ${r.relics && r.relics.length ? `<div class="relic-choices">${r.relics.map((name, i) =>
      `<button class="relic-choice" data-action="reward-relic" data-v="${i}">◆ <b>${esc(name)}</b><span>${esc(relicByName(name).text)}</span></button>`).join("")}</div>` : ""}
    <button class="big-btn ghost" data-action="reward-skip">SKIP — KEEP DECK LEAN</button>
  </div>`;
}

export function shopScreen(run) {
  const s = run.shop;
  return `${topBar(run)}<div class="panel shop-panel">
    <h1>SKY MARKET</h1><p class="map-sub">You have <b>${run.gold} gold</b>. Cards, relics, healing, card removal.</p>
    <div class="choice-row">${s.cards.map((c, i) => `<div class="choice">
      ${cardView(run, null, { name: c.name, up: false }, i, false, null)}
      <button class="big-btn" data-action="shop-card" data-v="${i}" ${c.sold || run.gold < c.price ? "disabled" : ""}>${c.sold ? "SOLD" : c.price + " GOLD"}</button></div>`).join("")}
    </div>
    <div class="relic-choices">${s.relics.map((r, i) =>
      `<button class="relic-choice" data-action="shop-relic" data-v="${i}" ${r.sold || run.gold < r.price ? "disabled" : ""}>
        ◆ <b>${esc(r.name)} — ${r.sold ? "SOLD" : r.price + " gold"}</b><span>${esc(relicByName(r.name).text)}</span></button>`).join("")}
      <button class="relic-choice" data-action="shop-heal" ${s.healed || run.gold < s.healPrice ? "disabled" : ""}>☼ <b>Hot meal — ${s.healPrice} gold</b><span>Heal 18 HP</span></button>
      <button class="relic-choice" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? "disabled" : ""}>✦ <b>Remove a card — ${s.removePrice} gold</b><span>Thin the deck</span></button>
    </div>
    <button class="big-btn" data-action="leave">LEAVE SHOP →</button>
  </div>`;
}

export function eventScreen(run) {
  const e = run.event;
  return `${topBar(run)}<div class="panel">
    <div class="event-icon">${e.icon}</div><h1>${esc(e.name)}</h1>
    <p class="event-text">${esc(e.text)}</p>
    <div class="event-choices">${e.choices.map((c, i) =>
      `<button class="big-btn" data-action="event-choice" data-v="${i}">${esc(c.label)}</button>`).join("")}</div>
    ${run.message ? `<p class="hint">${esc(run.message)}</p>` : ""}
  </div>`;
}

export function restScreen(run) {
  return `${topBar(run)}<div class="panel">
    <div class="event-icon">🔥</div><h1>REST BALLOON</h1>
    <p class="event-text">A warm platform above the clouds. Heal, or sharpen one card.</p>
    <div class="event-choices">
      <button class="big-btn" data-action="rest-heal">HEAL ${30 + (run.relics.includes("Rest Hammock") ? 10 : 0)} HP</button>
      <button class="big-btn" data-action="rest-upgrade">UPGRADE A CARD</button>
    </div></div>`;
}

export function pickCardScreen(run, mode) {
  return `${topBar(run)}<div class="panel">
    <h1>${mode === "upgrade" ? "UPGRADE WHICH CARD?" : "REMOVE WHICH CARD?"}</h1>
    <div class="deck-grid">${run.deck.map((inst, i) =>
      `<button class="deck-card" data-action="pick-card" data-v="${i}">${cardDef(inst).icon} <b>${esc(inst.name)}${inst.up ? "+" : ""}</b>
       <span>${esc(cardText(cardDef(inst)))}</span></button>`).join("")}</div>
    <button class="big-btn ghost" data-action="pick-cancel">CANCEL</button>
  </div>`;
}

export function deckOverlay(run) {
  return `<div class="overlay"><div class="panel">
    <h1>YOUR DECK — ${run.deck.length} CARDS</h1>
    <div class="deck-grid">${run.deck.map((inst) =>
      `<div class="deck-card">${cardDef(inst).icon} <b>${esc(inst.name)}${inst.up ? "+" : ""}</b>
       <span>${esc(cardText(cardDef(inst)))}</span></div>`).join("")}</div>
    <p class="hint">Relics: ${run.relics.map((r) => `${relicByName(r).icon} ${esc(r)}`).join(" · ")}</p>
    <button class="big-btn" data-action="close-overlay">BACK</button></div></div>`;
}

export function helpOverlay() {
  return `<div class="overlay"><div class="panel help">
    <h1>HOW TO FLY</h1>
    <p>🎈 <b>Altitude is your weapon.</b> Everyone floats at altitude 1–5, drawn where they truly are.</p>
    <p>📦 <b>DROP cards</b> only play from above the target and deal <b>+6 damage per level</b> you are over them. Two levels above: +12.</p>
    <p>🌬️ <b>The forecast</b> shows the wind NOW, NEXT and THEN. Plan your climb before the thermal arrives.</p>
    <p>⚔️ <b>Enemy intents</b> are exact. A foe above you hits +2 harder per level — drag them down or climb away.</p>
    <p>🗺️ Cross <b>27 floors in 3 acts</b>: battles, elites, shops, rests, events, and a boss at each act's crown.</p>
    <p>⌨️ Keys 1–7 pick a card, click a foe to target, Enter plays, Space ends the turn, M map, D deck, H help, Esc cancels.</p>
    <button class="big-btn" data-action="close-overlay">BACK</button></div></div>`;
}

export function titleScreen(seed) {
  return `<div class="title-screen">
    <div class="sun big"></div><div class="cloud c1"></div><div class="cloud c2"></div>
    <div class="title-balloon">${spriteImg("player", "Dawn regatta pilot", "title-sprite")}</div>
    <h1 class="game-title">UPDRAFT!</h1>
    <p class="subtitle">THE DAWN REGATTA</p>
    <p class="title-hook">Ride the 3-turn wind forecast above monsters —<br>and drop the cargo on them.</p>
    <p class="title-counts">84 cards · 32 relics · 30 foes · 9 bosses · 3 acts · 27 floors · 15 events · 8 winds</p>
    <button class="big-btn start" data-action="start">▶ START THE REGATTA</button>
    <div class="seed-row">Seed <input id="seed-input" value="${seed}" size="10">
      <button data-action="start-seed">PLAY THIS SEED</button></div>
    <p class="hint">Keyboard + mouse · no network · sound starts after your first click</p>
  </div>`;
}

export function endScreen(run, won) {
  return `${topBar(run)}<div class="panel end">
    <div class="event-icon">${won ? "🏆" : "🎈"}</div>
    <h1>${won ? "REGATTA CHAMPION!" : "THE BALLOON GOES DOWN"}</h1>
    <p class="event-text">${won
      ? "You crossed all 27 floors and dropped the Storm Crown itself."
      : `Your run ends in Act ${run.act}, ${ACTS_3[run.act - 1]}.`}</p>
    <div class="end-stats">
      <span>Battles won<b>${run.stats.battles}</b></span>
      <span>Elites<b>${run.stats.elites}</b></span>
      <span>Bosses<b>${run.stats.bosses}</b></span>
      <span>Deck<b>${run.deck.length} cards</b></span>
      <span>Relics<b>${run.relics.length}</b></span>
      <span>Gold<b>${run.gold}</b></span>
      <span>Seed<b>${run.seed}</b></span>
    </div>
    <button class="big-btn start" data-action="restart">↻ NEW REGATTA</button>
  </div>`;
}
