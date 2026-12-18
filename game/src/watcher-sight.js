// watcher-sight: lantern cones, seen/alarm meters, belief ghost, recovery.
// Seen fills inside a cone, drains in fog; alarm follows seen with lag and
// cools 16/s while you freeze in fog (the near-miss 76% -> 41% recovery).
export const CONE_LEN = 300, CONE_HALF = 0.46, FOG_COOL = 16;
export function inFog(p, banks) {
  return banks.some(b => Math.hypot(p.x-b.x, (p.y-b.y)*1.6) < b.r);
}
export function inCone(w, p) {
  const dx = p.x-w.x, dy = p.y-w.y, dist = Math.hypot(dx,dy);
  if (dist > CONE_LEN) return 0;
  let d = Math.atan2(dy,dx) - w.angle;
  while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI;
  return Math.abs(d) < CONE_HALF ? 1 - dist/CONE_LEN : 0;
}
export function stepWatcher(w, player, banks, dt, time, decoy) {
  // patrol: learnable sine loop around anchor, cone sweeps with travel
  w.x += Math.cos(w.phase + time*0.35) * 26 * dt;
  w.y += Math.sin(w.phase + time*0.35) * 18 * dt;
  const target = decoy || (w.belief && time < w.belief.until ? w.belief : null);
  if (target) w.angle = Math.atan2(target.y-w.y, target.x-w.x);
  else w.angle = w.phase + Math.sin(time*0.5 + w.phase) * 1.1;
  const vis = inFog(player, banks) ? 0 : inCone(w, player);
  w.seen = Math.max(0, Math.min(100, w.seen + (vis > 0 ? vis*90*dt : -34*dt)));
  if (vis > 0) w.belief = { x: player.x, y: player.y, until: time + 6 };
  return vis;
}
export function stepMeters(state, anyVis, hidden, frozen, dt) {
  state.seen = Math.max(0, Math.min(100,
    state.seen + (anyVis ? 55*dt : hidden ? -46*dt : -18*dt)));
  const cool = hidden && frozen ? FOG_COOL : hidden ? 9 : 3;
  state.alarm = Math.max(0, Math.min(100,
    state.alarm + (state.seen > 70 ? 26*dt : -cool*dt)));
  state.nearMiss = state.alarmPeak > 70 && state.alarm < state.alarmPeak - 30;
  state.alarmPeak = Math.max(state.alarm, state.nearMiss ? 0 : state.alarmPeak || 0);
  return state.alarm >= 100;
}
