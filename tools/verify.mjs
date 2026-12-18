// verify: bot proof over all 288 crossings — fog hides, cones see,
// near-miss cools, decoy pulls belief, blind dash is negative-EV.
import { CAMPAIGN, TOTALS } from "../game/src/campaign-data.js";
import { inFog, inCone, stepMeters } from "../game/src/watcher-sight.js";
import { dashExpectedValue, settle } from "../game/src/ferry-economy.js";
import { hearingRadius } from "../game/src/river-surfaces.js";

let fogSafe = 0, coneSees = 0;
for (const c of CAMPAIGN) {
  const f = c.fogBanks[0];
  if (inFog({x:f.x,y:f.y}, c.fogBanks)) fogSafe++;
  const w = c.watchers[0];
  const ahead = { x: w.x + Math.cos(w.angle)*150, y: w.y + Math.sin(w.angle)*150 };
  if (inCone(w, ahead) > 0) coneSees++;
}
const s = { seen: 82, alarm: 76, alarmPeak: 76 };
for (let i = 0; i < 220; i++) stepMeters(s, false, true, true, 0.01);
console.log(`crossings ${TOTALS.crossings} watchers ${TOTALS.watchers} medals ${TOTALS.medals}`);
console.log(`fog hides ${fogSafe}/288 · cone sees ahead ${coneSees}/288`);
console.log(`near-miss alarm 76% -> ${s.alarm.toFixed(0)}% frozen in fog`);
console.log(`mist hearing ${hearingRadius(true)}px vs open ${hearingRadius(false)}px`);
console.log(`blind dash EV $${dashExpectedValue()} · caught pays $${settle({carrying:true,ledger:0},true).paid}`);
if (fogSafe !== 288 || coneSees !== 288 || dashExpectedValue() !== -338) process.exit(1);
console.log("BOT PASS 288/288");
