// 32 relics, 4 per trigger family, each bending a visible decision.
const R = (name, icon, trigger, text, fx) => ({ name, icon, trigger, text, fx });
export const RELICS_32 = [
  R("Brass Compass", "🧭", "battleStart", "Start battles at altitude 4", { startAlt: 4 }),
  R("First Postmark", "📮", "battleStart", "Draw 2 extra on turn 1", { firstDraw: 2 }),
  R("Padded Basket", "🧺", "battleStart", "Start battles with 8 Block", { startBlock: 8 }),
  R("Lucky Stamp", "🍀", "battleStart", "First card each battle costs 0", { firstFree: 1 }),
  R("Sun Dial", "☀️", "turnWind", "At altitude 5, +1 Energy", { highEnergy: 1 }),
  R("Coal Reserve", "🪨", "turnWind", "+1 Energy on turn 1", { firstEnergy: 1 }),
  R("Thermal Map", "🗺️", "turnWind", "Thermal also draws 1", { thermalDraw: 1 }),
  R("Rain Cloak", "☂️", "turnWind", "Rain Veil Block is doubled", { rainDouble: 1 }),
  R("Winch Gloves", "🧤", "climb", "Climbing gains 2 Block", { climbBlock: 2 }),
  R("Ballast Hooks", "🪝", "climb", "Sinking draws 1", { sinkDraw: 1 }),
  R("Sky Boots", "🥾", "climb", "First climb each turn is +1 more", { climbBoost: 1 }),
  R("Anchor Charm", "⚓", "climb", "Downdraft cannot move you", { downdraftImmune: 1 }),
  R("Anvil Polish", "⚒️", "drop", "DROP cards deal +2", { dropBonus: 2 }),
  R("Cargo Ribbon", "🎀", "drop", "DROP kills heal 3", { dropKillHeal: 3 }),
  R("Heavy Wax Seal", "🕯️", "drop", "DROP from 3+ above: +1 Energy", { dropHighEnergy: 1 }),
  R("Parachute Cord", "🪂", "drop", "First DROP each battle draws 1", { firstDropDraw: 1 }),
  R("Canvas Patch", "🩹", "hurt", "First HP loss each battle is halved", { halveFirst: 1 }),
  R("Wicker Aegis", "🛡️", "hurt", "Block cards give +2 Block", { blockBonus: 2 }),
  R("Thorn Rigging", "🌹", "hurt", "Attackers take 3 back", { thorns: 3 }),
  R("Emergency Vent", "💨", "hurt", "When hurt, climb +1", { hurtClimb: 1 }),
  R("Toll Receipt", "🧾", "kill", "Kills pay +4 gold", { killGold: 4 }),
  R("Victory Bunting", "🎉", "kill", "Kills heal 2", { killHeal: 2 }),
  R("Salvage Net", "🥅", "kill", "Elites drop a second relic choice", { eliteExtra: 1 }),
  R("Post Horn", "📯", "kill", "Kills draw 1", { killDraw: 1 }),
  R("Sorting Gloves", "🧤", "drawDiscard", "Discarding draws 1 extra", { discardDraw: 1 }),
  R("Ink Bottle", "🖋️", "drawDiscard", "Every 5th card drawn: +1 Energy", { fifthEnergy: 1 }),
  R("Twine Spool", "🧵", "drawDiscard", "Retain 1 card each turn", { retainOne: 1 }),
  R("Letter Opener", "✂️", "drawDiscard", "Exhausting a card gains 3 Block", { exhaustBlock: 3 }),
  R("Merchant's Scale", "⚖️", "mapShop", "Shops 20% cheaper", { shopDiscount: 1 }),
  R("Rest Hammock", "🛏️", "mapShop", "Rest heals +10 more", { restHeal: 10 }),
  R("Map Case", "🗺️", "mapShop", "Events pay +15 gold", { eventGold: 15 }),
  R("Toll Pass", "🎫", "mapShop", "Elites pay +25 gold", { eliteGold: 25 }),
];
export const relicByName = (n) => RELICS_32.find((r) => r.name === n);
export const hasRelicFx = (relics, key) => relics.some((r) => r.fx[key]);
export const relicFxSum = (relics, key) => relics.reduce((s, r) => s + (r.fx[key] || 0), 0);
