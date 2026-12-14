// One run: 72 HP, 3 Energy, a 10-card deck, one starting relic, 27 floors.
import { CARDS_84, STARTER_DECK } from "./cards-84.js";
import { RELICS_32 } from "./relics-32.js";
import { FOES_30, BOSSES_9, foesForAct, bossesForAct } from "./foes-30-bosses-9.js";
import { EVENTS_15, eventsForAct } from "./events-15.js";
import { WINDS_8 } from "./wind-forecast.js";
import { buildBranchingMap, makeRng, nodeById } from "./regatta-map.js";
import { makeCard, shuffle } from "./altitude-combat.js";

export const CONTENT_COUNTS = {
  cards: CARDS_84.length, relics: RELICS_32.length, foes: FOES_30.length,
  bosses: BOSSES_9.length, acts: 3, floors: 27, events: EVENTS_15.length, winds: WINDS_8.length,
};
export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, hp: 72, maxhp: 72, gold: 99,
    deck: STARTER_DECK.map((n) => makeCard(n)),
    relics: ["Brass Compass"],
    map: buildBranchingMap(rng), nodeId: null, act: 1,
    stats: { battles: 0, elites: 0, bosses: 0, cardsTaken: 0 },
    screen: "map", battle: null, reward: null, shop: null, event: null, message: "",
    available: null,
  };
}
export function startNode(run, node) {
  run.nodeId = node.id; run.act = node.act; node.done = true;
  run.available = node.next.slice();
  return node;
}
export function encounterFor(run, node) {
  const rng = run.rng;
  if (node.type === "boss") {
    const boss = bossesForAct(node.act)[Math.floor(rng() * 3)];
    const escort = foesForAct(node.act, false)[Math.floor(rng() * 7)];
    const scaledBoss = { ...boss, hp: Math.round(boss.hp * 0.92) };
    return node.act === 1 ? [scaledBoss] : [scaledBoss, { ...escort, hp: Math.round(escort.hp * 0.65) }];
  }
  if (node.type === "elite") {
    const elite = foesForAct(node.act, true)[Math.floor(rng() * 3)];
    return [{ ...elite, hp: Math.round(elite.hp * 0.9) }];
  }
  const pool = foesForAct(node.act, false);
  const first = pool[Math.floor(rng() * pool.length)];
  if (node.floor >= 2 && rng() < 0.55) {
    let second = pool[Math.floor(rng() * pool.length)];
    if (second.name === first.name) second = pool[(pool.indexOf(second) + 1) % pool.length];
    return [first, second].map((f) => ({ ...f, hp: Math.round(f.hp * 0.85) }));
  }
  return [{ ...first, hp: Math.round(first.hp * 0.9) }];
}
export function cardRewardChoices(run, rareOnly = false) {
  const pool = CARDS_84.filter((c) => rareOnly ? c.rarity === "rare" : true);
  return shuffle(pool, run.rng).slice(0, 3).map((c) => c.name);
}
export function relicChoices(run, n = 3) {
  const pool = RELICS_32.filter((r) => !run.relics.includes(r.name));
  return shuffle(pool, run.rng).slice(0, n).map((r) => r.name);
}
export function makeShop(run) {
  const discount = run.relics.includes("Merchant's Scale") ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  return {
    cards: cardRewardChoices(run).map((name) => ({ name, price: price(45 + Math.floor(run.rng() * 30)), sold: false })),
    relics: relicChoices(run, 2).map((name) => ({ name, price: price(120), sold: false })),
    healPrice: price(30), removePrice: price(60), healed: false, removed: false,
  };
}
export function eventFor(run, node) {
  const pool = eventsForAct(node.act);
  return pool[Math.floor(run.rng() * pool.length)];
}
export function applyEventChoice(run, choice) {
  const fx = choice.fx, notes = [];
  if (fx.gold && run.gold + fx.gold < 0) return { ok: false, reason: "Not enough gold" };
  if (fx.gold) { run.gold += fx.gold; notes.push(`${fx.gold > 0 ? "+" : ""}${fx.gold} gold`); }
  if (run.relics.includes("Map Case") && fx.gold > 0) { run.gold += 15; notes.push("+15 Map Case gold"); }
  if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.heal) { run.hp = Math.min(run.maxhp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.maxhp) { run.maxhp += fx.maxhp; run.hp += fx.maxhp; notes.push(`+${fx.maxhp} max HP`); }
  if (fx.card) {
    const name = cardRewardChoices(run, !!fx.rare)[0];
    run.deck.push(makeCard(name)); notes.push(`added ${name}`);
  }
  if (fx.relic) {
    const name = relicChoices(run, 1)[0];
    if (name) { run.relics.push(name); notes.push(`gained relic ${name}`); }
  }
  return { ok: true, notes, needs: fx.upgrade ? "upgrade" : fx.remove ? "remove" : fx.fight ? "fight" : null };
}
export const currentNode = (run) => nodeById(run.map, run.nodeId);
