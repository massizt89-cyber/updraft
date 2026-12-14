// 15 events, 5 per act, every choice priced in plain numbers.
const E = (name, act, icon, text, choices) => ({ name, act, icon, text, choices });
const C = (label, fx) => ({ label, fx });
export const EVENTS_15 = [
  E("Fallen Mailbag", 1, "📬", "A postbag snagged on a windmill.", [C("Take 40 gold", { gold: 40 }), C("Add a random card", { card: 1 }), C("Leave it", {})]),
  E("Orchard Keeper", 1, "🍎", "She trades cider for help with the nets.", [C("Heal 14 HP", { heal: 14 }), C("Pay 30 gold, upgrade a card", { gold: -30, upgrade: 1 }), C("Wave and drift on", {})]),
  E("Kite Festival", 1, "🪁", "Children dare you to thread the ribbons.", [C("Risk it: -8 HP, +70 gold", { hp: -8, gold: 70 }), C("Watch: heal 6 HP", { heal: 6 })]),
  E("Old Postmaster", 1, "📮", "He offers to burn one letter forever.", [C("Remove a card", { remove: 1 }), C("Take his relic for 60 gold", { gold: -60, relic: 1 }), C("Decline", {})]),
  E("Bee Line", 1, "🐝", "A honey balloon blocks the lane.", [C("Fight for its cargo", { fight: 1 }), C("Pay 25 gold toll", { gold: -25 }), C("Sink away: -5 HP", { hp: -5 })]),
  E("Cloud Toll Booth", 2, "🎫", "The booth floats with no road beneath.", [C("Pay 45 gold, gain a relic", { gold: -45, relic: 1 }), C("Ram it: -10 HP, +50 gold", { hp: -10, gold: 50 }), C("Climb over: nothing", {})]),
  E("Mirror Pond Sky", 2, "🪞", "Your reflection flies upside down.", [C("Upgrade a card", { upgrade: 1 }), C("Remove a card, heal 8", { remove: 1, heal: 8 })]),
  E("Stranded Nun", 2, "⚓", "Her anchor chain is tangled in cloud.", [C("Free her: heal 18 HP", { heal: 18 }), C("Take her spare relic", { relic: 1, hp: -6 })]),
  E("Propeller Shrine", 2, "🌀", "Offerings spin slowly in the wind.", [C("Offer 40 gold: +6 max HP", { gold: -40, maxhp: 6 }), C("Offer a card: remove it, +60 gold", { remove: 1, gold: 60 }), C("Pray: heal 8", { heal: 8 })]),
  E("Lantern Market", 2, "🏮", "Night stalls hang from ropes.", [C("Buy a card for 35 gold", { gold: -35, card: 1 }), C("Sell ballast: +45 gold, -6 HP", { gold: 45, hp: -6 }), C("Browse only", {})]),
  E("Storm Altar", 3, "⛈️", "Lightning writes on the altar stone.", [C("Touch it: -12 HP, gain a relic", { hp: -12, relic: 1 }), C("Offer 60 gold: upgrade a card", { gold: -60, upgrade: 1 }), C("Back away", {})]),
  E("Fallen Crown", 3, "👑", "A crown rests on a thunderhead.", [C("Wear it: +8 max HP, -8 HP", { maxhp: 8, hp: -8 }), C("Sell it: +90 gold", { gold: 90 })]),
  E("The Last Postbox", 3, "📮", "One slot, one letter, no address.", [C("Post a card away: remove it", { remove: 1 }), C("Post gold: -50 gold, heal 20", { gold: -50, heal: 20 }), C("Keep flying", {})]),
  E("Dragon's Postman", 3, "🐉", "He delivers to the Storm Crown itself.", [C("Trade stories: add a rare card", { card: 1, rare: 1 }), C("Race him: -10 HP, +80 gold", { hp: -10, gold: 80 }), C("Rest in his wake: heal 12", { heal: 12 })]),
  E("Golden Current", 3, "✦", "The wind itself glitters here.", [C("Ride it: +70 gold", { gold: 70 }), C("Bottle it: gain a relic, -8 HP", { relic: 1, hp: -8 }), C("Heal in the warm air: 10 HP", { heal: 10 })]),
];
export const eventsForAct = (act) => EVENTS_15.filter((e) => e.act === act);
