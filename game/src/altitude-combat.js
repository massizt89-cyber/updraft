// Altitude combat: height is the weapon, the forecast is the plan.
// Every preview number is the exact number that will happen.
import { CARDS_84, cardByName, upgraded } from "./cards-84.js";
import { WINDS_8, windById, rollForecast, advanceForecast, clampAltitude, DROP_DAMAGE_PER_LEVEL } from "./wind-forecast.js";
import { RELICS_32, relicByName, hasRelicFx, relicFxSum } from "./relics-32.js";
import { FOES_30, parseIntent } from "./foes-30-bosses-9.js";

let uid = 1;
export const makeCard = (name, up = false) => ({ name, up, uid: uid++ });
export const cardDef = (inst) => inst.up ? upgraded(cardByName(inst.name)) : cardByName(inst.name);
export const shuffle = (arr, rng) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function startBattle(run, foeDefs, rng) {
  const relics = run.relics.map(relicByName);
  const b = {
    foes: foeDefs.map((d) => ({ ...d, maxhp: d.hp, block: 0, str: 0, vuln: 0, weak: 0, intentIdx: 0 })),
    playerAlt: hasRelicFx(relics, "startAlt") ? 4 : 3,
    energy: 3, maxEnergy: 3, block: relicFxSum(relics, "startBlock"), str: 0,
    hand: [], drawPile: shuffle(run.deck.map((c) => ({ ...c })), rng), discard: [], exhausted: [],
    forecast: rollForecast(rng), turn: 1, powers: {}, log: [], over: false, won: false,
    cardsPlayed: 0, firstDropDone: false, firstHurtDone: false, drawnTotal: 0, climbUsed: false, impact: null,
  };
  if (hasRelicFx(relics, "firstEnergy")) b.energy += 1;
  drawCards(run, b, 5 + relicFxSum(relics, "firstDraw"), rng);
  applyWind(run, b, b.forecast[0], rng);
  return b;
}

export function drawCards(run, b, n, rng) {
  const relics = run.relics.map(relicByName);
  for (let i = 0; i < n; i++) {
    if (!b.drawPile.length) { b.drawPile = shuffle(b.discard, rng); b.discard = []; }
    if (!b.drawPile.length) return;
    if (b.hand.length >= 10) { b.discard.push(b.drawPile.pop()); continue; }
    b.hand.push(b.drawPile.pop());
    b.drawnTotal++;
    if (hasRelicFx(relics, "fifthEnergy") && b.drawnTotal % 5 === 0) b.energy += 1;
  }
}

export function applyWind(run, b, windId, rng) {
  const relics = run.relics.map(relicByName);
  let w = windById(windId);
  const boss = b.foes.find((f) => f.rule === "reverseWind" && f.hp > 0);
  if (boss && (w.selfAlt || 0) !== 0)
    w = { ...w, selfAlt: -w.selfAlt, name: w.name + " (reversed!)" };
  const before = b.playerAlt;
  if (w.id === "downdraft" && hasRelicFx(relics, "downdraftImmune")) {
    b.log.push("Anchor Charm holds you against the downdraft.");
  } else if (w.selfAlt) movePlayer(run, b, w.selfAlt);
  if (w.selfHurt) hurtPlayer(run, b, w.selfHurt, "storm");
  if (w.draw) drawCards(run, b, w.draw, rng);
  if (w.foeAlt) for (const f of b.foes) if (f.hp > 0 && f.rule !== "anchor") f.alt = clampAltitude(f.alt + (f.alt >= b.playerAlt ? 1 : -1));
  if (w.block) b.block += w.block * (hasRelicFx(relics, "rainDouble") ? 2 : 1);
  if (w.energyIfHigh && b.playerAlt >= 4) b.energy += w.energyIfHigh;
  if (w.id === "thermal" && hasRelicFx(relics, "thermalDraw")) drawCards(run, b, 1, rng);
  if (b.powers.windBlock) b.block += b.powers.windBlock;
  if (b.powers.windDraw && w.id !== "calm") drawCards(run, b, 1, rng);
  b.log.push(`Wind: ${w.name} — ${w.text}. Altitude ${before}→${b.playerAlt}.`);
  return w;
}

export function movePlayer(run, b, delta) {
  const relics = run.relics.map(relicByName);
  let d = delta;
  if (d > 0 && hasRelicFx(relics, "climbBoost") && !b.climbUsed) { d += 1; b.climbUsed = true; }
  const cap = b.foes.some((f) => f.rule === "ceiling" && f.hp > 0) ? 4 : 5;
  const before = b.playerAlt;
  b.playerAlt = Math.max(1, Math.min(cap, b.playerAlt + d));
  const moved = b.playerAlt - before;
  if (moved > 0) {
    b.block += relicFxSum(relics, "climbBlock") + (b.powers.climbBlock || 0);
    const mirror = b.foes.find((f) => f.rule === "mirror" && f.hp > 0);
    if (mirror) mirror.alt = clampAltitude(mirror.alt + moved);
  }
  if (moved < 0 && hasRelicFx(relics, "sinkDraw")) return "sinkDraw";
  return moved;
}

export function hurtPlayer(run, b, amount, source = "attack") {
  const relics = run.relics.map(relicByName);
  let dmg = amount;
  const blocked = Math.min(b.block, dmg);
  b.block -= blocked; dmg -= blocked;
  if (dmg > 0 && !b.firstHurtDone && hasRelicFx(relics, "halveFirst")) {
    dmg = Math.ceil(dmg / 2); b.firstHurtDone = true;
    b.log.push("Canvas Patch halves the first wound.");
  }
  run.hp -= dmg;
  if (dmg > 0 && source === "attack" && hasRelicFx(relics, "hurtClimb")) movePlayer(run, b, 1);
  return { blocked, hpLoss: dmg };
}

export function effectiveStr(run, b) {
  return b.str + (b.powers.lowStr && b.playerAlt <= 2 ? b.powers.lowStr : 0);
}

// Exact preview: altitude, Strength, Vulnerable, Block — the number that will happen.
export function previewExactDamage(run, b, inst, foe) {
  const card = cardDef(inst), f = card.fx;
  const over = foe ? b.playerAlt - foe.alt : 0;
  let per = 0;
  if (f.p) per = f.p + Math.max(0, over) * DROP_DAMAGE_PER_LEVEL + (b.powers.dropBonus || 0)
    + relicFxSum(run.relics.map(relicByName), "dropBonus");
  if (f.d) per = f.d + effectiveStr(run, b) + (f.ifAboveD && over > 0 ? f.ifAboveD : 0)
    + (f.ifLowD && b.playerAlt <= 2 ? f.ifLowD : 0);
  if (foe && foe.vuln > 0) per = Math.floor(per * 1.5);
  const hits = f.h || 1;
  let blockLeft = foe ? foe.block : 0, hpLoss = 0;
  for (let i = 0; i < hits; i++) {
    const blocked = Math.min(blockLeft, per);
    blockLeft -= blocked; hpLoss += per - blocked;
  }
  return { per, hits, hpLoss, over, total: per * hits };
}

export function cardCost(run, b, inst) {
  const relics = run.relics.map(relicByName);
  let cost = cardDef(inst).cost;
  if (b.cardsPlayed === 0 && hasRelicFx(relics, "firstFree")) cost = 0;
  if (b.cardsPlayed === 0 && b.foes.some((f) => f.rule === "toll" && f.hp > 0)) cost += 1;
  return cost;
}

export function canPlay(run, b, inst, foe) {
  const card = cardDef(inst);
  if (b.over) return "Battle over";
  if (cardCost(run, b, inst) > b.energy) return "Not enough Energy";
  if (card.kind === "DROP") {
    const targets = card.target === "all" ? b.foes.filter((f) => f.hp > 0) : foe ? [foe] : [];
    if (!targets.length) return "Pick a target below you";
    if (!targets.some((t) => b.playerAlt > t.alt)) return "DROP needs you above the target";
  }
  if ((card.target === "foe") && (!foe || foe.hp <= 0)) return "Pick a living foe";
  return null;
}

export function playCard(run, b, handIdx, foeIdx, rng) {
  const inst = b.hand[handIdx];
  if (!inst) return { ok: false, reason: "No card" };
  const card = cardDef(inst), f = card.fx;
  const foe = foeIdx != null ? b.foes[foeIdx] : b.foes.find((x) => x.hp > 0);
  const reason = canPlay(run, b, inst, foe);
  if (reason) return { ok: false, reason };
  b.energy -= cardCost(run, b, inst);
  b.cardsPlayed++;
  b.hand.splice(handIdx, 1);
  const relics = run.relics.map(relicByName);
  const events = [];
  b.impact = null; // only a DROP that truly resolves may leave an impact on screen
  const targets = card.target === "all" ? b.foes.filter((x) => x.hp > 0)
    : card.target === "foe" || card.kind === "DROP" ? [foe] : [];
  // Damage first, with the exact previewed number.
  if (f.p || f.d) {
    for (const t of targets) {
      if (f.p && b.playerAlt <= t.alt) continue;
      if (f.p && t.rule === "catchDrop" && !b.firstDropDone) {
        events.push(`${t.name} catches your first DROP!`);
        continue;
      }
      const pv = previewExactDamage(run, b, inst, t);
      let blockLeft = t.block;
      for (let i = 0; i < pv.hits; i++) {
        const blocked = Math.min(blockLeft, pv.per);
        blockLeft -= blocked; t.hp -= pv.per - blocked;
      }
      t.block = blockLeft;
      if (f.p) b.impact = { card: card.name, foeIndex: b.foes.indexOf(t), foe: t.name,
        amount: pv.per, hpLoss: pv.hpLoss, over: pv.over, fromAlt: b.playerAlt, toAlt: t.alt, turn: b.turn };
      events.push(`${card.name} hits ${t.name} for ${pv.hpLoss} HP${f.p ? ` (DROP ${pv.per}, ${pv.over} above)` : ""}.`);
      if (t.hp <= 0) onKill(run, b, t, rng, f.p > 0);
    }
    if (f.p) {
      if (!b.firstDropDone && hasRelicFx(relics, "firstDropDraw")) drawCards(run, b, 1, rng);
      if (b.powers.dropDraw) drawCards(run, b, 1, rng);
      if (foe && b.playerAlt - foe.alt >= 3 && hasRelicFx(relics, "dropHighEnergy")) b.energy += 1;
      b.firstDropDone = true;
    }
  }
  if (f.v && foe) foe.vuln += f.v;
  if (f.w && foe) foe.weak += f.w;
  if (f.f) for (const t of targets) if (t.hp > 0 && t.rule !== "anchor") t.alt = clampAltitude(t.alt + f.f);
  if (f.a) { const r = movePlayer(run, b, f.a); if (r === "sinkDraw") drawCards(run, b, 1, rng); }
  if (f.b) b.block += f.b + relicFxSum(relics, "blockBonus");
  if (f.ifHighB && b.playerAlt >= 4) b.block += f.ifHighB;
  if (f.ifLowB && b.playerAlt <= 2) b.block += f.ifLowB;
  if (f.s) b.str += f.s;
  if (f.heal) run.hp = Math.min(run.maxhp, run.hp + f.heal);
  if (f.gold) run.gold += f.gold;
  if (f.hurt) hurtPlayer(run, b, f.hurt, "self");
  if (f.e) b.energy += f.e;
  if (f.ifLowE && b.playerAlt <= 2) b.energy += f.ifLowE;
  if (f.ifWindE && b.forecast[1] === "tailwind") b.energy += f.ifWindE;
  if (f.disc) {
    for (let i = 0; i < f.disc && b.hand.length; i++)
      b.discard.push(b.hand.splice(Math.floor(rng() * b.hand.length), 1)[0]);
    drawCards(run, b, f.disc + relicFxSum(relics, "discardDraw"), rng);
  }
  if (f.dr) drawCards(run, b, f.dr, rng);
  if (f.shift) { b.forecast = [b.forecast[0], b.forecast[2], b.forecast[1]]; events.push("Forecast rotated."); }
  if (f.setWind) { b.forecast[1] = f.setWind; events.push(`Next wind forced: ${windById(f.setWind).name}.`); }
  for (const k of ["lowStr", "windBlock", "windDraw", "dropBonus", "climbBlock", "dropDraw", "turnEnergy", "turnBlock"])
    if (f[k]) b.powers[k] = (b.powers[k] || 0) + f[k];
  if (f.ex) { b.exhausted.push(inst); if (hasRelicFx(relics, "exhaustBlock")) b.block += 3; }
  else if (card.kind === "POWER") b.exhausted.push(inst);
  else b.discard.push(inst);
  b.log.push(...events);
  checkBattleEnd(run, b);
  return { ok: true, events };
}

function onKill(run, b, foe, rng, byDrop) {
  const relics = run.relics.map(relicByName);
  run.gold += relicFxSum(relics, "killGold");
  if (hasRelicFx(relics, "killHeal")) run.hp = Math.min(run.maxhp, run.hp + 2);
  if (byDrop && hasRelicFx(relics, "dropKillHeal")) run.hp = Math.min(run.maxhp, run.hp + 3);
  if (hasRelicFx(relics, "killDraw")) drawCards(run, b, 1, rng);
  b.log.push(`${foe.name} goes down!`);
}

export function intentOf(foe) { return parseIntent(foe.pattern[foe.intentIdx % foe.pattern.length]); }
export function intentDamage(run, b, foe) {
  const it = intentOf(foe);
  if (it.kind !== "hit") return 0;
  let dmg = it.n + foe.str + Math.max(0, foe.alt - b.playerAlt) * 2;
  if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
  return dmg;
}
export function intentText(run, b, foe) {
  const it = intentOf(foe);
  if (it.kind === "hit") return `ATTACK ${intentDamage(run, b, foe)}`;
  return { climb: "CLIMB +1", sink: "SINK -1", block: `BLOCK ${it.n}`, buff: `BUFF +${it.n}`,
    drag: "DRAG YOU DOWN", lift: "LIFT YOU UP", siphon: "STEAL 8 GOLD" }[it.kind] || it.kind.toUpperCase();
}

export function resolveEnemyIntents(run, b, rng) {
  const relics = run.relics.map(relicByName);
  for (const foe of b.foes) {
    if (foe.hp <= 0 || run.hp <= 0) continue;
    const it = intentOf(foe);
    if (it.kind === "hit") {
      const dmg = intentDamage(run, b, foe);
      const r = hurtPlayer(run, b, dmg);
      b.log.push(`${foe.name} attacks for ${dmg} (${r.hpLoss} HP through Block).`);
      if (hasRelicFx(relics, "thorns")) { foe.hp -= 3; if (foe.hp <= 0) onKill(run, b, foe, rng, false); }
    } else if (it.kind === "climb") foe.alt = clampAltitude(foe.alt + 1);
    else if (it.kind === "sink") foe.alt = clampAltitude(foe.alt - 1);
    else if (it.kind === "block") foe.block += it.n;
    else if (it.kind === "buff") foe.str += it.n;
    else if (it.kind === "drag") movePlayer(run, b, -1);
    else if (it.kind === "lift") movePlayer(run, b, 1);
    else if (it.kind === "siphon") { const s = Math.min(8, run.gold); run.gold -= s; b.log.push(`${foe.name} steals ${s} gold.`); }
    foe.intentIdx++;
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
  }
  const summoner = b.foes.find((f) => f.rule === "summon" && f.hp > 0);
  if (summoner && b.turn % 3 === 0 && b.foes.filter((f) => f.hp > 0).length < 3) {
    const kite = FOES_30.find((f) => f.name === "Toll Kite");
    b.foes.push({ ...kite, maxhp: kite.hp, block: 0, str: 0, vuln: 0, weak: 0, intentIdx: 0 });
    b.log.push(`${summoner.name} calls a Toll Kite!`);
  }
}

export function endTurn(run, b, rng) {
  if (b.over) return;
  b.impact = null;
  const relics = run.relics.map(relicByName);
  let retained = 0;
  b.hand = b.hand.filter((inst) => {
    const keep = cardDef(inst).fx.ret || (hasRelicFx(relics, "retainOne") && retained++ === 0);
    if (!keep) b.discard.push(inst);
    return keep;
  });
  for (const foe of b.foes) if (foe.hp > 0) foe.block = foe.rule === "stormShield" ? 10 : 0;
  resolveEnemyIntents(run, b, rng);
  checkBattleEnd(run, b);
  if (b.over) return;
  b.turn++;
  b.climbUsed = false;
  b.block = b.powers.turnBlock || 0;
  b.energy = b.maxEnergy + (b.powers.turnEnergy || 0);
  const scrambler = b.foes.find((f) => f.rule === "scramble" && f.hp > 0);
  b.forecast = advanceForecast(b.forecast, rng);
  if (scrambler) b.forecast = shuffle(b.forecast, rng);
  drawCards(run, b, 5, rng);
  applyWind(run, b, b.forecast[0], rng);
  checkBattleEnd(run, b);
}

export function checkBattleEnd(run, b) {
  if (run.hp <= 0) { b.over = true; b.won = false; }
  else if (b.foes.every((f) => f.hp <= 0)) { b.over = true; b.won = true; }
  return b.over;
}
export { CARDS_84, WINDS_8, RELICS_32 };
