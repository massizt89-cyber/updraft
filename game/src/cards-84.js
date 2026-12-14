// 84 distinct cards as data rows over one bounded effect engine — no per-card code paths.
// fx keys: d damage, p DROP base, h hits, b Block, a self altitude, f foe altitude,
// dr draw, e Energy, s Strength, v Vulnerable, w Weak, heal, gold, ex exhaust, ret retain,
// disc discard-to-draw, shift rotate forecast, setWind force next wind, hurt self damage.
const R = (name, cost, kind, target, icon, fx, rarity = "common") =>
  ({ name, cost, kind, target, icon, fx, rarity });
export const CARDS_84 = [
  // 12 climb / sink / reposition
  R("Burner", 1, "SKILL", "self", "🔥", { a: 1, b: 3 }),
  R("Full Burn", 1, "SKILL", "self", "🎈", { a: 2, hurt: 2 }),
  R("Vent Steam", 0, "SKILL", "self", "💨", { a: -1, dr: 1 }),
  R("Sandbag Drop", 0, "SKILL", "self", "🪨", { a: 1, ex: 1 }),
  R("Rope Ladder", 1, "SKILL", "self", "🪜", { a: 1, dr: 1 }),
  R("Cooling Rags", 1, "SKILL", "self", "🧣", { a: -2, b: 8, heal: 1 }),
  R("Dawn Thermals", 2, "SKILL", "self", "🌅", { a: 2, e: 1 }),
  R("Ballast Shuffle", 1, "SKILL", "self", "⚖️", { a: 1, disc: 1 }),
  R("Kite Sail", 1, "SKILL", "self", "🪁", { a: 1, s: 1 }),
  R("Anchor Brake", 1, "SKILL", "self", "⚓", { a: -1, b: 6, ret: 1 }),
  R("Spiral Ascent", 2, "SKILL", "self", "🌀", { a: 3, ex: 1 }),
  R("Low Skim", 0, "SKILL", "self", "🌾", { a: -1, e: 1, ifLowB: 5 }),
  // 12 DROP cargo — only from above, +6 damage per level over the target
  R("Grand Anvil", 2, "DROP", "foe", "⚒️", { p: 12 }, "uncommon"),
  R("Mail Crate", 1, "DROP", "foe", "📦", { p: 7, dr: 1 }),
  R("Iron Kettle", 1, "DROP", "foe", "🫖", { p: 9 }),
  R("Seed Sack", 1, "DROP", "foe", "🌱", { p: 6, heal: 2 }),
  R("Twin Barrels", 2, "DROP", "foe", "🛢️", { p: 5, h: 2 }),
  R("Bell Clapper", 1, "DROP", "foe", "🔔", { p: 8, w: 1 }),
  R("Frozen Ham", 2, "DROP", "foe", "🍖", { p: 14, a: 1 }, "uncommon"),
  R("Tool Chest", 2, "DROP", "all", "🧰", { p: 8 }, "uncommon"),
  R("Glass Beehive", 1, "DROP", "foe", "🐝", { p: 7, v: 2 }),
  R("Anchor Chain", 2, "DROP", "foe", "⛓️", { p: 10, f: -1 }, "uncommon"),
  R("Piano Lesson", 3, "DROP", "foe", "🎹", { p: 20, ex: 1 }, "rare"),
  R("Lunch Pail", 0, "DROP", "foe", "🍱", { p: 4, gold: 3 }),
  // 10 direct attacks
  R("Harpoon", 1, "ATTACK", "foe", "🔱", { d: 7 }),
  R("Signal Flare", 1, "ATTACK", "foe", "🧨", { d: 5, v: 1 }),
  R("Crossbow Post", 1, "ATTACK", "foe", "🏹", { d: 6, ifAboveD: 4 }),
  R("Propeller Gust", 1, "ATTACK", "all", "🌀", { d: 4 }),
  R("Boarding Pike", 2, "ATTACK", "foe", "🗡️", { d: 11, a: -1 }),
  R("Cannon Letter", 2, "ATTACK", "foe", "💣", { d: 9, dr: 1 }, "uncommon"),
  R("Sling Stones", 0, "ATTACK", "foe", "🪨", { d: 3, h: 2 }),
  R("Storm Net", 1, "ATTACK", "foe", "🕸️", { d: 5, f: -1 }),
  R("Ramming Basket", 2, "ATTACK", "foe", "🧺", { d: 8, b: 5 }),
  R("Sky Torpedo", 3, "ATTACK", "foe", "🚀", { d: 18, ex: 1 }, "rare"),
  // 8 pull / push foes between altitude lanes
  R("Grapple Line", 1, "SKILL", "foe", "🪝", { d: 4, f: -1 }),
  R("Winch Down", 1, "SKILL", "foe", "🎣", { f: -2, b: 4 }),
  R("Gust Fan", 1, "SKILL", "foe", "🪭", { f: 1, dr: 1 }),
  R("Tow Kite", 2, "SKILL", "all", "🪁", { f: -1 }, "uncommon"),
  R("Balloon Magnet", 2, "SKILL", "foe", "🧲", { f: -1, v: 2 }, "uncommon"),
  R("Updraft Trap", 1, "SKILL", "foe", "🌪️", { f: 2, w: 1 }),
  R("Rope Snare", 0, "SKILL", "foe", "🪢", { f: -1, ex: 1 }),
  R("Toll Hook", 1, "ATTACK", "foe", "🪝", { d: 6, f: 1, gold: 2 }),
  // 10 Block and defence
  R("Canvas Shield", 1, "SKILL", "self", "🛡️", { b: 8 }),
  R("Wicker Guard", 1, "SKILL", "self", "🧺", { b: 6, dr: 1 }),
  R("Patch Kit", 1, "SKILL", "self", "🩹", { b: 5, heal: 3 }),
  R("Storm Shutters", 2, "SKILL", "self", "🪟", { b: 14 }),
  R("High Guard", 1, "SKILL", "self", "🏰", { b: 5, ifHighB: 6 }),
  R("Low Hedge", 1, "SKILL", "self", "🌿", { b: 5, ifLowB: 7 }),
  R("Parachute Silk", 0, "SKILL", "self", "🪂", { b: 4, a: -1 }),
  R("Iron Basket", 2, "SKILL", "self", "🧺", { b: 10, s: 1 }, "uncommon"),
  R("Rain Barrel", 1, "SKILL", "self", "🌧️", { b: 7, e: 1 }, "uncommon"),
  R("Aegis Envelope", 3, "SKILL", "self", "🎈", { b: 20, ret: 1 }, "rare"),
  // 10 draw / Energy / discard
  R("Tailwind Letter", 1, "SKILL", "self", "✉️", { dr: 2, ifWindE: 1 }),
  R("Postmaster", 2, "SKILL", "self", "📬", { dr: 3 }),
  R("Coal Shovel", 0, "SKILL", "self", "⛏️", { e: 1, hurt: 1 }),
  R("Second Breakfast", 1, "SKILL", "self", "🥐", { e: 2, ex: 1 }, "uncommon"),
  R("Sort the Mail", 1, "SKILL", "self", "🗂️", { disc: 2, dr: 1 }),
  R("Ink and Twine", 0, "SKILL", "self", "🧵", { dr: 1, ret: 1 }),
  R("Express Stamp", 1, "SKILL", "self", "📮", { dr: 2, a: 1, gold: 2 }, "uncommon"),
  R("Loose Change", 0, "SKILL", "self", "🪙", { gold: 8, ex: 1 }),
  R("Deep Pockets", 1, "SKILL", "self", "👖", { dr: 1, e: 1, b: 3 }, "uncommon"),
  R("Regatta Baton", 2, "SKILL", "self", "🏁", { dr: 2, e: 2, ex: 1 }, "rare"),
  // 6 ballast and low-altitude strength
  R("Heavy Heart", 1, "ATTACK", "foe", "🖤", { d: 6, ifLowD: 6 }),
  R("Ground Effect", 1, "SKILL", "self", "🛩️", { ifLowE: 2, b: 3 }),
  R("Mud Skimmer", 1, "ATTACK", "all", "🌊", { d: 3, ifLowD: 4 }),
  R("Lead Boots", 1, "POWER", "self", "🥾", { lowStr: 2 }, "uncommon"),
  R("Dump Ballast", 2, "DROP", "all", "🏖️", { p: 6, a: 2, ex: 1 }, "uncommon"),
  R("River Mirror", 1, "SKILL", "self", "🪞", { a: -2, dr: 2, b: 4 }, "uncommon"),
  // 8 read or bend the forecast
  R("Weather Vane", 1, "SKILL", "self", "🧭", { shift: 1, dr: 1 }),
  R("Barometer", 1, "POWER", "self", "🌡️", { windBlock: 3 }, "uncommon"),
  R("Call the Thermal", 1, "SKILL", "self", "☀️", { setWind: "thermal", b: 3 }, "uncommon"),
  R("Rain Dance", 1, "SKILL", "self", "💃", { setWind: "rainveil", heal: 2 }, "uncommon"),
  R("Storm Bargain", 0, "SKILL", "self", "⛈️", { setWind: "stormlift", hurt: 1 }, "uncommon"),
  R("Forecast Feint", 1, "ATTACK", "foe", "🔮", { d: 5, shift: 1 }),
  R("Golden Hour", 2, "SKILL", "self", "🌇", { setWind: "golden", dr: 2 }, "rare"),
  R("Wind Ledger", 1, "POWER", "self", "📒", { windDraw: 1 }, "rare"),
  // 8 lasting powers and rare turn-benders
  R("Rigger's Arms", 1, "POWER", "self", "💪", { s: 2 }, "uncommon"),
  R("Drop Master", 2, "POWER", "self", "🎯", { dropBonus: 3 }, "rare"),
  R("Feather Basket", 1, "POWER", "self", "🪶", { climbBlock: 3 }, "uncommon"),
  R("Cargo Nets", 1, "POWER", "self", "🥅", { dropDraw: 1 }, "uncommon"),
  R("Dawn Chorus", 2, "POWER", "self", "🐦", { turnEnergy: 1 }, "rare"),
  R("Second Envelope", 2, "POWER", "self", "🎈", { turnBlock: 4 }, "rare"),
  R("Regatta Champion", 3, "ATTACK", "all", "🏆", { d: 10, a: 1, dr: 1 }, "rare"),
  R("The Whole Postbag", 3, "DROP", "all", "📬", { p: 12, ex: 1, dr: 1 }, "rare"),
];
export const cardByName = (name) => CARDS_84.find((c) => c.name === name);
export const STARTER_DECK = ["Burner", "Burner", "Burner", "Iron Kettle", "Iron Kettle",
  "Harpoon", "Harpoon", "Canvas Shield", "Canvas Shield", "Tailwind Letter"];
export function cardSignature(c) {
  return [c.cost, c.kind, c.target, Object.keys(c.fx).sort().join("+")].join("|");
}
export function upgraded(card) {
  const fx = { ...card.fx };
  for (const k of ["d", "p", "b", "heal", "gold"]) if (fx[k]) fx[k] += k === "gold" ? 3 : 3;
  if (!fx.d && !fx.p && !fx.b) fx.dr = (fx.dr || 0) + 1;
  return { ...card, name: card.name + "+", fx, up: true };
}
export function cardText(card, ctx = {}) {
  const f = card.fx, parts = [];
  if (f.p) {
    const over = ctx.over ?? 0;
    parts.push(over > 0 ? `DROP ${f.p} + ${over * 6} = ${f.p + over * 6}` : `DROP ${f.p} +6/level above`);
    if (f.h) parts.push(`×${f.h} hits`);
  }
  if (f.d) parts.push(`Deal ${f.d + (ctx.str || 0)}${f.h ? " ×" + f.h : ""}`);
  if (f.b) parts.push(`Gain ${f.b} Block`);
  if (f.a) parts.push(f.a > 0 ? `Climb +${f.a}` : `Sink ${f.a}`);
  if (f.f) parts.push(f.f > 0 ? `Push foe up +${f.f}` : `Drag foe down ${f.f}`);
  if (f.dr) parts.push(`Draw ${f.dr}`);
  if (f.e) parts.push(`+${f.e} Energy`);
  if (f.s) parts.push(`+${f.s} Strength`);
  if (f.v) parts.push(`Vulnerable ${f.v}`);
  if (f.w) parts.push(`Weak ${f.w}`);
  if (f.heal) parts.push(`Heal ${f.heal}`);
  if (f.gold) parts.push(`+${f.gold} gold`);
  if (f.disc) parts.push(`Discard ${f.disc}, draw`);
  if (f.shift) parts.push("Rotate forecast");
  if (f.setWind) parts.push(`Next wind: ${f.setWind.toUpperCase()}`);
  if (f.hurt) parts.push(`Lose ${f.hurt} HP`);
  if (f.ifHighB) parts.push(`Alt 4+: +${f.ifHighB} Block`);
  if (f.ifLowB) parts.push(`Alt 1-2: +${f.ifLowB} Block`);
  if (f.ifLowD) parts.push(`Alt 1-2: +${f.ifLowD} dmg`);
  if (f.ifAboveD) parts.push(`Above foe: +${f.ifAboveD} dmg`);
  if (f.ifWindE) parts.push("Tailwind next: +1 Energy");
  if (f.ifLowE) parts.push(`Alt 1-2: +${f.ifLowE} Energy`);
  if (f.lowStr) parts.push(`Power: +${f.lowStr} Str at alt 1-2`);
  if (f.windBlock) parts.push(`Power: wind gives +${f.windBlock} Block`);
  if (f.windDraw) parts.push("Power: forecast pays draw");
  if (f.dropBonus) parts.push(`Power: DROP +${f.dropBonus}`);
  if (f.climbBlock) parts.push(`Power: climb gains ${f.climbBlock} Block`);
  if (f.dropDraw) parts.push("Power: DROP draws 1");
  if (f.turnEnergy) parts.push("Power: +1 Energy/turn");
  if (f.turnBlock) parts.push(`Power: +${f.turnBlock} Block/turn`);
  if (f.ret) parts.push("Retain");
  if (f.ex) parts.push("Exhaust");
  return parts.join(". ");
}
