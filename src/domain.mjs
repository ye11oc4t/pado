export const ships = Object.freeze([
  { id: "haeundae", name: "해운대 그린호", imo: "IMO 9918451", route: "부산 ↔ 로테르담", fuel: "메탄올", cii: "A", performance: 89, insurancePoolUsdc: 150000 },
  { id: "oryukdo", name: "오륙도 에코호", imo: "IMO 9918452", route: "부산 ↔ 싱가포르", fuel: "로터세일", cii: "A", performance: 84, insurancePoolUsdc: 120000 },
  { id: "gwangan", name: "광안대교 제로호", imo: "IMO 9918453", route: "부산 ↔ LA", fuel: "암모니아", cii: "B", performance: 87, insurancePoolUsdc: 135000 }
]);

export function calculateSettlement(input = {}) {
  const delayDays = Number(input.delayDays);
  const amountUsdc = Number(input.amountUsdc ?? 100);
  if (!Number.isFinite(delayDays) || delayDays < 0 || delayDays > 60) throw new RangeError("delayDays must be between 0 and 60");
  if (!Number.isFinite(amountUsdc) || amountUsdc <= 0 || amountUsdc > 1000000) throw new RangeError("amountUsdc must be between 0 and 1,000,000");
  const payoutRate = delayDays < 7 ? 0 : delayDays < 12 ? 0.35 : 1;
  const status = payoutRate === 0 ? "on_time" : payoutRate === 0.35 ? "partial_delay" : "extreme_delay";
  return { status, delayDays, payoutRate, payoutUsdc: Number((amountUsdc * payoutRate).toFixed(2)), certificateEligible: payoutRate === 0, network: "solana-devnet", mode: "preview" };
}

export function previewVote(input = {}) {
  const yes = Math.max(0, Number(input.yes ?? 0));
  const no = Math.max(0, Number(input.no ?? 0));
  const choice = input.choice === "no" ? "no" : "yes";
  const weight = Math.max(0.01, Math.min(100, Number(input.weight ?? 1)));
  const nextYes = yes + (choice === "yes" ? weight : 0);
  const nextNo = no + (choice === "no" ? weight : 0);
  const total = nextYes + nextNo || 1;
  return { yes: Number(nextYes.toFixed(2)), no: Number(nextNo.toFixed(2)), yesPercent: Number(((nextYes / total) * 100).toFixed(1)), noPercent: Number(((nextNo / total) * 100).toFixed(1)), mode: "preview" };
}
