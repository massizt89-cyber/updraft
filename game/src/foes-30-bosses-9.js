// 30 foes (10 per act: 7 regular + 3 elite) and 9 bosses (3 per act).
// Every foe has a readable silhouette tool and its own intent pattern.
const F = (name, act, elite, hp, alt, hue, tool, pattern) =>
  ({ name, act, elite, hp, alt, hue, tool, pattern });
export const FOES_30 = [
  F("Toll Kite", 1, 0, 26, 3, "#7a4fd0", "kite", ["hit 7", "climb", "hit 9"]),
  F("Post Bandit", 1, 0, 30, 2, "#8a5a2b", "sack", ["hit 8", "sink", "hit 8", "block 6"]),
  F("Orchard Crow", 1, 0, 22, 4, "#2e3a4a", "beak", ["hit 6", "hit 6", "climb"]),
  F("Scarecrow Raft", 1, 0, 34, 1, "#a67c2e", "hat", ["block 8", "hit 10", "sink"]),
  F("Bee Smuggler", 1, 0, 24, 3, "#d4a017", "hive", ["hit 5", "buff 2", "hit 8"]),
  F("River Pirate", 1, 0, 32, 2, "#1d7f6e", "sail", ["hit 9", "drag", "hit 7"]),
  F("Bell Ringer", 1, 0, 28, 3, "#b8860b", "bell", ["hit 7", "block 6", "hit 11"]),
  F("Windmill Duke", 1, 1, 52, 3, "#6b4fa1", "windmill", ["hit 11", "climb", "hit 13", "block 10"]),
  F("Harvest Warden", 1, 1, 58, 2, "#4a7c2e", "scythe", ["hit 12", "sink", "buff 2", "hit 14"]),
  F("Kite Corsair", 1, 1, 48, 4, "#c0392b", "kite", ["climb", "hit 12", "hit 10", "drag"]),
  F("Cloud Tollman", 2, 0, 40, 3, "#5b6abf", "tollgate", ["hit 10", "siphon", "hit 12"]),
  F("Umbrella Duellist", 2, 0, 36, 4, "#8e44ad", "umbrella", ["block 10", "hit 11", "climb"]),
  F("Propeller Monk", 2, 0, 42, 2, "#c96a1b", "propeller", ["hit 9", "hit 9", "sink", "buff 2"]),
  F("Lantern Thief", 2, 0, 34, 3, "#e67e22", "lantern", ["hit 8", "lift", "hit 13"]),
  F("Net Fisher", 2, 0, 44, 2, "#2471a3", "net", ["drag", "hit 11", "block 8"]),
  F("Chimney Sweep", 2, 0, 38, 5, "#555f6e", "chimney", ["hit 10", "sink", "hit 12"]),
  F("Anchor Nun", 2, 0, 46, 1, "#7d8aa0", "anchor", ["block 12", "hit 12", "hit 9"]),
  F("Toll Baroness", 2, 1, 72, 3, "#9333ea", "tollgate", ["siphon", "hit 14", "climb", "hit 16"]),
  F("Storm Shepherd", 2, 1, 66, 4, "#34495e", "crook", ["hit 13", "buff 3", "hit 15", "sink"]),
  F("Mirror Captain", 2, 1, 68, 3, "#16a085", "mirror", ["climb", "hit 14", "block 12", "hit 12"]),
  F("Crown Herald", 3, 0, 52, 4, "#b03a2e", "trumpet", ["hit 13", "buff 2", "hit 15"]),
  F("Hail Archer", 3, 0, 46, 5, "#5dade2", "bow", ["hit 12", "hit 12", "sink"]),
  F("Lightning Eel", 3, 0, 50, 3, "#f1c40f", "eel", ["hit 11", "climb", "hit 16"]),
  F("Frost Abbot", 3, 0, 56, 2, "#aed6f1", "mitre", ["block 14", "hit 14", "drag"]),
  F("Ember Juggler", 3, 0, 48, 3, "#e74c3c", "torch", ["hit 9", "hit 9", "hit 9", "climb"]),
  F("Void Postman", 3, 0, 54, 4, "#2c2c54", "sack", ["lift", "hit 15", "siphon"]),
  F("Gale Widow", 3, 0, 50, 5, "#6c3483", "veil", ["hit 14", "sink", "hit 14", "block 10"]),
  F("Thunder Knight", 3, 1, 88, 3, "#7d6608", "lance", ["hit 16", "climb", "hit 18", "block 14"]),
  F("Crown Taxman", 3, 1, 92, 2, "#922b21", "ledger", ["siphon", "hit 17", "buff 3", "hit 19"]),
  F("Storm Leviathan", 3, 1, 96, 4, "#1a5276", "fin", ["hit 15", "drag", "hit 18", "climb"]),
];
const B = (name, act, hp, alt, hue, tool, rule, ruleText, pattern) =>
  ({ name, act, hp, alt, hue, tool, rule, ruleText, pattern, boss: true });
export const BOSSES_9 = [
  B("The Toll Airship", 1, 86, 2, "#6b4fa1", "airship", "toll", "BOSS RULE: your first card each turn costs +1 Energy", ["hit 11", "block 10", "hit 14", "climb"]),
  B("Mother of Kites", 1, 78, 4, "#c0392b", "kite", "summon", "BOSS RULE: calls a Toll Kite every 3rd turn", ["climb", "hit 12", "hit 10", "sink"]),
  B("The Anchored Giant", 1, 98, 1, "#7d8aa0", "anchor", "anchor", "BOSS RULE: anchored — cannot be dragged or pushed", ["block 12", "hit 15", "hit 12"]),
  B("Baron Crosswind", 2, 112, 3, "#9333ea", "tollgate", "reverseWind", "BOSS RULE: reverses the forecast wind on you", ["hit 14", "climb", "hit 16", "block 12"]),
  B("The Mirror Regent", 2, 104, 3, "#16a085", "mirror", "mirror", "BOSS RULE: climbs whenever you climb", ["hit 13", "block 12", "hit 16", "sink"]),
  B("Captain Ceiling", 2, 118, 5, "#34495e", "ceiling", "ceiling", "BOSS RULE: altitude 5 is closed to you", ["hit 15", "sink", "hit 13", "buff 2"]),
  B("Storm Crown Dragon", 3, 150, 3, "#b03a2e", "dragon", "stormShield", "BOSS RULE: gains 10 Block each turn", ["hit 16", "climb", "hit 19", "block 14"]),
  B("The Drop Catcher", 3, 138, 2, "#e67e22", "net", "catchDrop", "BOSS RULE: catches your first DROP each battle", ["hit 15", "drag", "hit 18", "climb"]),
  B("Queen of the Forecast", 3, 144, 4, "#6c3483", "crown", "scramble", "BOSS RULE: scrambles your forecast each turn", ["hit 14", "lift", "hit 18", "buff 3"]),
];
export function parseIntent(token) {
  const [kind, n] = token.split(" ");
  return { kind, n: Number(n || 0), token };
}
export const foesForAct = (act, elite) => FOES_30.filter((f) => f.act === act && !!f.elite === !!elite);
export const bossesForAct = (act) => BOSSES_9.filter((b) => b.act === act);
