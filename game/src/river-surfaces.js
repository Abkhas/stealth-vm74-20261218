// river-surfaces: fog hides sight and breaks hearing, wake prints betray
// your last 25 seconds to a searching watcher, bell buoys ring when brushed.
export const WAKE_SECONDS = 25, BUOY_RING_R = 46, MIST_HEARING_R = 26;
export function dropWake(trail, p, time) {
  trail.push({ x:p.x, y:p.y, until: time + WAKE_SECONDS });
  while (trail.length && trail[0].until < time) trail.shift();
  return trail;
}
export function lastHeardSpot(trail, time) {
  const live = trail.filter(w => w.until > time);
  return live.length ? { x: live[0].x, y: live[0].y, until: time + 6 } : null;
}
export function brushedBuoy(p, buoys) {
  return buoys.find(b => Math.hypot(p.x-b.x, p.y-b.y) < BUOY_RING_R) || null;
}
export function hearingRadius(inMist) { return inMist ? MIST_HEARING_R : 168; }
