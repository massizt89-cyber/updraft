// Branching regatta map: 3 acts, 9 floors each, 27 floors, at most 3 lanes wide.
export const ACTS_3 = ["Dawn Fields", "Cloud Tolls", "Storm Crown"];
export const FLOORS_27 = 27;
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const rng = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  rng.state = () => s;
  return rng;
}
export function buildBranchingMap(rng) {
  const acts = [];
  for (let act = 1; act <= 3; act++) {
    const floors = [];
    for (let floor = 0; floor < 9; floor++) {
      let lanes;
      if (floor === 0 || floor === 8) lanes = [1];
      else if (floor === 4) lanes = [0, 1, 2];
      else lanes = [0, 1, 2].filter(() => rng() < 0.78);
      if (!lanes.length) lanes = [1];
      const nodes = lanes.map((lane) => ({
        id: `a${act}f${floor}l${lane}`, act, floor, lane, next: [],
        type: nodeType(rng, floor), done: false,
      }));
      floors.push(nodes);
    }
    // Guarantee each act offers a shop, a rest, an event and an elite on the road.
    const mid = floors.slice(2, 8).flat();
    const wanted = ["shop", "rest", "event", "elite"];
    wanted.forEach((type, i) => { if (mid[i * 2]) mid[i * 2].type = type; });
    for (let floor = 0; floor < 8; floor++)
      for (const node of floors[floor]) {
        node.next = floors[floor + 1].filter((n) => Math.abs(n.lane - node.lane) <= 1).map((n) => n.id);
        if (!node.next.length) node.next = [floors[floor + 1][0].id];
      }
    acts.push(floors);
  }
  return acts;
}
function nodeType(rng, floor) {
  if (floor === 0) return "battle";
  if (floor === 8) return "boss";
  if (floor === 7) return rng() < 0.6 ? "rest" : "battle";
  const r = rng();
  if (r < 0.42) return "battle";
  if (r < 0.55) return "elite";
  if (r < 0.70) return "event";
  if (r < 0.83) return "shop";
  return "rest";
}
export const allNodes = (map) => map.flat(2);
export const nodeById = (map, id) => allNodes(map).find((n) => n.id === id);
export function reachableFrom(map, node) {
  const seen = new Set(), stack = [node];
  while (stack.length) {
    const n = stack.pop();
    if (!n || seen.has(n.id)) continue;
    seen.add(n.id);
    for (const id of n.next) stack.push(nodeById(map, id));
  }
  return seen;
}
