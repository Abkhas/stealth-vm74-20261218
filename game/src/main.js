// main: THE GLASS FERRY loop — move unseen through fog, price every risk,
// bank $260 or carry $520 and lose all. WASD/arrows, Shift freeze,
// 1 decoy lantern, 3 dash, 4 carry, N next crossing, R retry.
import { CAMPAIGN, TOTALS } from "./campaign-data.js";
import { inFog, stepWatcher, stepMeters } from "./watcher-sight.js";
import { PRICES, applyPrice, settle } from "./ferry-economy.js";
import { dropWake, brushedBuoy, lastHeardSpot } from "./river-surfaces.js";
import { recordCrossing, codexLine } from "./codex-almanac.js";
import { drawWorld } from "./ferry-render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = {};
let idx = 0, g = null, last = performance.now();

function newCrossing(i) {
  const crossing = structuredClone(CAMPAIGN[i % CAMPAIGN.length]);
  return { crossing, player: { ...crossing.start }, decoy: null, wake: [],
    state: { seen:0, alarm:0, alarmPeak:0, ledger:0, carrying:false, log:[] },
    time: 0, banner: `${crossing.name} · tide ${crossing.tide}/12`, done:false };
}
g = newCrossing(0);
addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true;
  if (e.key === "1" && !g.decoy) { g.decoy = { x:g.player.x+180, y:g.player.y-120, until:g.time+7 };
    applyPrice(g.state,"decoy"); g.banner = "DECOY LANTERN -$35 · SHE CHASES THE GHOST"; }
  if (e.key === "4") { g.state.carrying = true; g.banner = "CARRYING $520 · CAUGHT = LOSE ALL"; }
  if (e.key.toLowerCase() === "n") { idx++; g = newCrossing(idx); }
  if (e.key.toLowerCase() === "r") g = newCrossing(idx);
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

function step(now) {
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  if (!g.done) {
    g.time += dt;
    g.state.ledger += PRICES.dawnPerSec * dt;
    const frozen = keys["shift"];
    const speed = keys["3"] ? 340 : 165;
    if (!frozen) {
      if (keys["w"]||keys["arrowup"]) g.player.y -= speed*dt;
      if (keys["s"]||keys["arrowdown"]) g.player.y += speed*dt;
      if (keys["a"]||keys["arrowleft"]) g.player.x -= speed*dt;
      if (keys["d"]||keys["arrowright"]) g.player.x += speed*dt;
      dropWake(g.wake, g.player, g.time);
    }
    g.player.x = Math.max(30, Math.min(994, g.player.x));
    g.player.y = Math.max(96, Math.min(545, g.player.y));
    const hidden = inFog(g.player, g.crossing.fogBanks);
    const decoy = g.decoy && g.time < g.decoy.until ? g.decoy : null;
    let anyVis = false;
    for (const w of g.crossing.watchers) {
      if (!decoy && !w.belief) { const s = lastHeardSpot(g.wake, g.time); if (s && hidden) w.belief = s; }
      anyVis = stepWatcher(w, g.player, g.crossing.fogBanks, dt, g.time, decoy) > 0 || anyVis;
    }
    const buoy = brushedBuoy(g.player, g.crossing.buoys);
    if (buoy && !buoy.rung) { buoy.rung = true; applyPrice(g.state,"buoy");
      g.banner = "BELL BUOY RINGS -$45"; }
    const caught = stepMeters(g.state, anyVis, hidden, frozen, dt);
    if (g.state.nearMiss) g.banner = `NEAR MISS · ALARM COOLING ${Math.round(g.state.alarm)}%`;
    if (caught) { g.done = true; g.banner = settle(g.state,true).note + " · R retry"; }
    if (Math.hypot(g.player.x-g.crossing.exit.x, g.player.y-g.crossing.exit.y) < 56) {
      g.done = true; const r = settle(g.state,false);
      recordCrossing(g.crossing, r, g.state.alarmPeak);
      g.banner = `${r.note} · paid $${r.paid} · N next · ${codexLine()}`;
    }
  }
  drawWorld(ctx, g);
  requestAnimationFrame(step);
}
console.log("THE GLASS FERRY", TOTALS);
requestAnimationFrame(step);
