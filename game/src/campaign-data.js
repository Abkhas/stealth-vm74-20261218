// campaign-data: 24 river reaches x 12 dawn tides = 288 crossings,
// 4 watchers each = 1,152 watchers, 3 medals each = 864 medals.
export const REACHES = ["Glass Ferry","Lock Gate","Reed Marsh","Lighthouse Quay",
  "Bell Buoy Reach","Millrace","Ferry Steps","Salt Pan","Heron Bend","Chain Bridge",
  "Customs Dock","Fog Hollow","Tide Mill","Coal Wharf","Willow Cut","Lantern Row",
  "Eel Trap","Granary Pier","Mistral Reach","Old Tollhouse","Cinder Bank",
  "Pilgrim Steps","Night Market","Dawn Gate"];
export const WATCHER_NAMES = ["MARA","TOMAS","INES","BRAM"];
export function makeCrossing(reach, tide) {
  const seed = reach * 31 + tide * 7 + 11;
  const rnd = (n) => { const x = Math.sin(seed * 999 + n * 131) * 10000; return x - Math.floor(x); };
  return {
    id: reach * 12 + tide, name: REACHES[reach], tide: tide + 1,
    watchers: WATCHER_NAMES.map((name, i) => ({
      name, x: 180 + rnd(i) * 660, y: 150 + rnd(i + 9) * 330,
      angle: rnd(i + 20) * Math.PI * 2, patrolR: 60 + rnd(i + 30) * 90,
      phase: rnd(i + 40) * Math.PI * 2, seen: 0, belief: null })),
    fogBanks: [0,1,2].map(i => ({ x: 160 + rnd(i+50)*700, y: 180 + rnd(i+60)*320, r: 95 + rnd(i+70)*55 })),
    buoys: [0,1].map(i => ({ x: 140 + rnd(i+80)*740, y: 170 + rnd(i+90)*340 })),
    exit: { x: 920, y: 300 }, start: { x: 90, y: 470 },
    bank: 260, carry: 520, medals: ["UNSEEN","NO ALARM","SWIFT"] };
}
export const CAMPAIGN = REACHES.flatMap((_, r) => Array.from({length:12}, (_, t) => makeCrossing(r, t)));
export const TOTALS = { crossings: CAMPAIGN.length,
  watchers: CAMPAIGN.reduce((a,c)=>a+c.watchers.length,0),
  medals: CAMPAIGN.reduce((a,c)=>a+c.medals.length,0) };
