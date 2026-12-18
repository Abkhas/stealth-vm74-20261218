// codex-almanac: named log of every crossing, streak and medal, so the
// campaign reads as 288 crossings with a memory, not 288 resets.
export const CODEX = [];
export function recordCrossing(crossing, result, alarmPeak) {
  const medals = [];
  if (alarmPeak < 30) medals.push("UNSEEN");
  if (alarmPeak < 70) medals.push("NO ALARM");
  if (result.paid >= 520) medals.push("SWIFT");
  CODEX.push({ crossing: crossing.id + 1, reach: crossing.name,
    tide: crossing.tide, paid: result.paid, medals });
  return medals;
}
export function streak(codex = CODEX) {
  let n = 0;
  for (let i = codex.length - 1; i >= 0 && codex[i].paid > 0; i--) n++;
  return n;
}
export function codexLine(codex = CODEX) {
  const paid = codex.reduce((a,c)=>a+c.paid,0);
  const medals = codex.reduce((a,c)=>a+c.medals.length,0);
  return `${codex.length} crossings logged · $${paid} banked · ${medals} medals · streak x${streak(codex)}`;
}
