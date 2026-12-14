// UPDRAFT! controller: title → map → battle/reward/shop/event/rest → champion or down.
import { newRun, encounterFor, cardRewardChoices, relicChoices, makeShop, eventFor, applyEventChoice } from "./run-state.js";
import { startBattle, playCard, endTurn, makeCard, cardDef } from "./altitude-combat.js";
import { nodeById } from "./regatta-map.js";
import * as view from "./battle-screen.js";
import { sfx, setMuted } from "./sound.js";

const app = document.getElementById("app");
let run = null, selCard = null, selFoe = 0, overlay = null, pickMode = null, pickReturn = null;
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

function render() {
  if (!run) { app.innerHTML = view.titleScreen(params.get("seed") || Math.floor(Math.random() * 900000 + 100000)); return; }
  let html = "";
  if (overlay === "deck") html = view.deckOverlay(run);
  else if (overlay === "help") html = view.helpOverlay();
  else if (overlay === "map") html = view.mapScreen(run, false);
  else if (pickMode) html = view.pickCardScreen(run, pickMode);
  else if (run.screen === "battle") html = view.battleScreen(run, selCard, selFoe);
  else if (run.screen === "map") html = view.mapScreen(run, true);
  else if (run.screen === "reward") html = view.rewardScreen(run);
  else if (run.screen === "shop") html = view.shopScreen(run);
  else if (run.screen === "event") html = view.eventScreen(run);
  else if (run.screen === "rest") html = view.restScreen(run);
  else if (run.screen === "won") html = view.endScreen(run, true);
  else if (run.screen === "lost") html = view.endScreen(run, false);
  app.innerHTML = html;
  fitStage();
}
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  app.style.transform = `translate(-50%,-50%) scale(${scale})`;
}
addEventListener("resize", fitStage);

function begin(seed) {
  run = newRun(seed);
  selCard = null; selFoe = 0; overlay = null; pickMode = null;
  run.available = run.map[0][0].map((n) => n.id);
  run.screen = "map";
  render();
}
function enterNode(node) {
  run.nodeId = node.id; run.act = node.act; node.done = true;
  run.available = node.next.slice();
  run.message = "";
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    run.battle = startBattle(run, encounterFor(run, node), run.rng);
    run.screen = "battle"; selCard = null; selFoe = 0;
    sfx.wind();
  } else if (node.type === "shop") { run.shop = makeShop(run); run.screen = "shop"; }
  else if (node.type === "event") { run.event = eventFor(run, node); run.screen = "event"; }
  else if (node.type === "rest") run.screen = "rest";
  render();
}
function afterNode() {
  const node = nodeById(run.map, run.nodeId);
  if (node.type === "boss" && node.act === 3) { run.screen = "won"; sfx.win(); render(); return; }
  if (node.type === "boss") {
    run.act = node.act + 1;
    run.available = run.map[run.act - 1][0].map((n) => n.id);
    run.hp = Math.min(run.maxhp, run.hp + 12);
    run.message = "Act cleared! +12 HP. The wind rises…";
  }
  run.screen = "map";
  render();
}
function battleFinished() {
  const b = run.battle, node = nodeById(run.map, run.nodeId);
  if (!b.won) { run.screen = "lost"; sfx.lose(); render(); return; }
  run.stats.battles++;
  const gold = node.type === "boss" ? 90 : node.type === "elite" ? 55 : 18 + Math.floor(run.rng() * 16);
  run.hp = Math.min(run.maxhp, run.hp + 4);
  run.gold += gold + (node.type === "elite" && run.relics.includes("Toll Pass") ? 25 : 0);
  sfx.coin();
  const relics = node.type === "elite" || node.type === "boss"
    ? relicChoices(run, run.relics.includes("Salvage Net") && node.type === "elite" ? 4 : 3) : [];
  if (node.type === "elite") run.stats.elites++;
  if (node.type === "boss") run.stats.bosses++;
  run.reward = {
    title: node.type === "boss" ? "BOSS DOWN!" : node.type === "elite" ? "ELITE DOWN!" : "VICTORY!",
    sub: `+${gold} gold, +4 HP snack. Take 1 card${relics.length ? " and 1 relic" : ""}, or skip.`,
    cards: cardRewardChoices(run), relics, tookCard: false, tookRelic: !relics.length,
  };
  run.screen = "reward";
  render();
}
function tryPlay(i) {
  const b = run.battle;
  const inst = b.hand[i];
  if (!inst) return;
  const foe = b.foes[selFoe] && b.foes[selFoe].hp > 0 ? selFoe : b.foes.findIndex((f) => f.hp > 0);
  const kind = cardDef(inst).kind;
  const beforeAlt = b.playerAlt;
  const res = playCard(run, b, i, foe, run.rng);
  if (!res.ok) { run.message = res.reason; selCard = i; render(); return; }
  run.message = res.events[res.events.length - 1] || "";
  selCard = null;
  if (kind === "DROP") { sfx.drop(); setTimeout(() => sfx.thud(), 180); }
  else if (b.playerAlt > beforeAlt) sfx.climb();
  else sfx.card();
  if (b.over) battleFinished(); else render();
}

app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const action = el.dataset.action, v = el.dataset.v;
  if (action === "start") begin(Math.floor(Math.random() * 900000 + 100000));
  else if (action === "start-seed") begin(Number(document.getElementById("seed-input").value) || 1);
  else if (action === "restart") { run = null; render(); }
  else if (action === "mute") { run.muted = !run.muted; setMuted(run.muted); render(); }
  else if (action === "overlay") { overlay = v; render(); }
  else if (action === "close-overlay") { overlay = null; render(); }
  else if (action === "node") enterNode(nodeById(run.map, v));
  else if (action === "foe") { selFoe = Number(v); render(); }
  else if (action === "card") {
    const i = Number(v);
    if (run.screen !== "battle") return;
    if (selCard === i) tryPlay(i);
    else { selCard = i; run.message = "Click again (or Enter) to play."; render(); }
  }
  else if (action === "end-turn") {
    endTurn(run, run.battle, run.rng);
    selCard = null; run.message = run.battle.log[run.battle.log.length - 1] || "";
    sfx.wind();
    if (run.battle.over) battleFinished(); else render();
  }
  else if (action === "reward-card") {
    if (!run.reward.tookCard) {
      run.deck.push(makeCard(run.reward.cards[Number(v)]));
      run.reward.tookCard = true; run.stats.cardsTaken++; sfx.card();
    }
    if (run.reward.tookRelic) afterNode(); else render();
  }
  else if (action === "reward-relic") {
    if (!run.reward.tookRelic) { run.relics.push(run.reward.relics[Number(v)]); run.reward.tookRelic = true; sfx.coin(); }
    if (run.reward.tookCard) afterNode(); else render();
  }
  else if (action === "reward-skip") afterNode();
  else if (action === "shop-card") {
    const c = run.shop.cards[Number(v)];
    run.gold -= c.price; c.sold = true; run.deck.push(makeCard(c.name)); sfx.coin(); render();
  }
  else if (action === "shop-relic") {
    const r = run.shop.relics[Number(v)];
    run.gold -= r.price; r.sold = true; run.relics.push(r.name); sfx.coin(); render();
  }
  else if (action === "shop-heal") {
    run.gold -= run.shop.healPrice; run.shop.healed = true;
    run.hp = Math.min(run.maxhp, run.hp + 18); render();
  }
  else if (action === "shop-remove") {
    run.gold -= run.shop.removePrice; run.shop.removed = true;
    pickMode = "remove"; pickReturn = "shop"; render();
  }
  else if (action === "leave") afterNode();
  else if (action === "event-choice") {
    const res = applyEventChoice(run, run.event.choices[Number(v)]);
    if (!res.ok) { run.message = res.reason; render(); return; }
    run.message = res.notes.join(" · ");
    if (res.needs === "upgrade" || res.needs === "remove") { pickMode = res.needs; pickReturn = "after"; render(); }
    else if (res.needs === "fight") {
      const node = nodeById(run.map, run.nodeId);
      run.battle = startBattle(run, encounterFor(run, { ...node, type: "elite" }), run.rng);
      run.screen = "battle"; render();
    }
    else if (run.hp <= 0) { run.screen = "lost"; render(); }
    else afterNode();
  }
  else if (action === "rest-heal") {
    run.hp = Math.min(run.maxhp, run.hp + 30 + (run.relics.includes("Rest Hammock") ? 10 : 0));
    afterNode();
  }
  else if (action === "rest-upgrade") { pickMode = "upgrade"; pickReturn = "after"; render(); }
  else if (action === "pick-card") {
    const i = Number(v);
    if (pickMode === "upgrade" && !run.deck[i].up) run.deck[i] = { ...run.deck[i], up: true };
    if (pickMode === "remove" && run.deck.length > 5) run.deck.splice(i, 1);
    const back = pickReturn; pickMode = null; pickReturn = null;
    if (back === "shop") { run.screen = "shop"; render(); } else afterNode();
  }
  else if (action === "pick-cancel") { pickMode = null; render(); }
});

addEventListener("keydown", (e) => {
  if (!run) { if (e.key === "Enter") begin(123456); return; }
  const k = e.key.toLowerCase();
  if (k === "m") { overlay = overlay === "map" ? null : "map"; render(); }
  else if (k === "d") { overlay = overlay === "deck" ? null : "deck"; render(); }
  else if (k === "h") { overlay = overlay === "help" ? null : "help"; render(); }
  else if (k === "escape") { overlay = null; selCard = null; render(); }
  else if (run.screen === "battle" && !overlay) {
    if (/^[1-7]$/.test(k)) { const i = Number(k) - 1; if (run.battle.hand[i]) { selCard = i; render(); } }
    else if (k === "enter" && selCard != null) tryPlay(selCard);
    else if (k === " ") { e.preventDefault(); document.querySelector('[data-action="end-turn"]')?.click(); }
    else if (k === "arrowright" || k === "tab") {
      e.preventDefault();
      const alive = run.battle.foes.map((f, i) => f.hp > 0 ? i : -1).filter((i) => i >= 0);
      selFoe = alive[(alive.indexOf(selFoe) + 1) % alive.length] ?? 0; render();
    }
  }
});

// Deterministic legal states for the maker's own screenshots (?shot=cover|map|shop|boss).
function shotState(kind) {
  begin(20261212);
  if (kind === "map") {
    run.act = 2;
    run.map[0].flat().forEach((n) => n.done = true);
    run.map[1].slice(0, 4).flat().forEach((n) => n.done = true);
    const here = run.map[1][3][1] || run.map[1][3][0];
    run.nodeId = here.id; run.available = here.next.slice();
    run.hp = 47; run.gold = 148;
    run.deck.push(...["Grand Anvil", "Grapple Line", "Canvas Shield", "Weather Vane", "Mail Crate", "Rigger's Arms", "Storm Shutters"].map((n) => makeCard(n)));
    run.relics.push("Anvil Polish", "Thermal Map", "Canvas Patch");
    run.screen = "map"; render(); return;
  }
  if (kind === "shop") {
    run.act = 2; run.hp = 47; run.gold = 214;
    run.deck.push(...["Grand Anvil", "Grapple Line", "Weather Vane", "Mail Crate", "Rigger's Arms", "Storm Shutters", "Tailwind Letter"].map((n) => makeCard(n)));
    run.relics.push("Winch Gloves", "Thermal Map", "Canvas Patch");
    run.nodeId = run.map[1][4][1].id;
    run.shop = makeShop(run); run.screen = "shop"; render(); return;
  }
  // cover / boss: a real battle state reached through the normal engine.
  const act = kind === "boss" ? 3 : 2;
  run.act = act; run.hp = kind === "boss" ? 58 : 47; run.gold = 148;
  run.deck.push(...["Grand Anvil", "Grapple Line", "Weather Vane", "Mail Crate", "Rigger's Arms", "Storm Shutters", "Tailwind Letter"].map((n) => makeCard(n)));
  run.relics.push("Winch Gloves", "Thermal Map", "Canvas Patch");
  const node = kind === "boss" ? run.map[2][8][0] : (run.map[1][4][1] || run.map[1][4][0]);
  node.type = "boss"; run.nodeId = node.id; node.done = true;
  run.battle = startBattle(run, encounterFor(run, node), run.rng);
  const b = run.battle;
  if (kind === "cover") Object.assign(b.foes[0], { name: "The Mirror Regent", tool: "mirror", hue: "#16a085", hp: 96, maxhp: 96, pattern: ["hit 13", "block 12", "hit 16", "sink"], rule: "mirror", ruleText: "BOSS RULE: climbs whenever you climb" });
  if (kind === "boss") Object.assign(b.foes[0], { name: "Storm Crown Dragon", tool: "dragon", hue: "#b03a2e", hp: 132, maxhp: 138, pattern: ["hit 16", "climb", "hit 19", "block 14"], rule: "stormShield", ruleText: "BOSS RULE: gains 10 Block each turn" });
  b.playerAlt = 4; b.block = 5; b.energy = 3;
  b.forecast = ["thermal", "calm", "downdraft"];
  b.foes[0].alt = 2; b.foes[0].str = 0; b.foes[0].intentIdx = 0; // ATTACK 13
  if (b.foes[1]) { Object.assign(b.foes[1], { name: "Umbrella Duellist", tool: "umbrella", hue: "#8e44ad", alt: 3, intentIdx: 2, pattern: ["block 10", "hit 11", "climb"], hp: 30, maxhp: 36, boss: false, rule: undefined, ruleText: undefined }); }
  b.hand = ["Burner", "Grand Anvil", "Grapple Line", "Canvas Shield", "Tailwind Letter", "Storm Shutters"].map((n) => makeCard(n));
  run.screen = "battle"; selFoe = 0;
  if (kind === "cover") {
    // A screenshot of the payoff after the normal engine resolves it, never a painted claim.
    const res = playCard(run, b, 1, 0, run.rng);
    run.message = res.events[res.events.length - 1] || "";
    selCard = null;
  } else {
    b.hand = b.hand.slice(0, 5);
    selCard = 1;
  }
  render();
}
if (shot) shotState(shot); else render();
window.__updraft = { get run() { return run; }, begin, shotState };
