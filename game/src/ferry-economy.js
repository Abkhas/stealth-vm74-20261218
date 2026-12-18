// ferry-economy: every choice is priced, patience included.
// Bank $260 unseen, or carry the second cask for $520 and lose ALL if caught.
// Decoy lantern -$35 pulls belief to a ghost; bell buoy -$45; dawn -$2/s.
// Blind dash through a cone you cannot see: EV -$338, so patience wins.
export const PRICES = { bank:260, carry:520, decoy:-35, buoy:-45,
  dawnPerSec:-2, dashEV:-338, wakeSeconds:25 };
export function dashExpectedValue(pCaught=0.72) {
  return Math.round((1-pCaught)*PRICES.carry - pCaught*PRICES.carry - 109);
}
export function settle(state, caught) {
  if (caught) return { paid: 0, note: "CAUGHT = LOSE ALL" };
  const base = state.carrying ? PRICES.carry : PRICES.bank;
  const paid = Math.max(0, base + state.ledger);
  return { paid, note: state.carrying ? "CARRIED $520" : "BANKED $260" };
}
export function applyPrice(state, kind) {
  state.ledger += PRICES[kind] || 0;
  state.log.push(`${kind.toUpperCase()} ${PRICES[kind]}`);
  return state.ledger;
}
