export type Tier = {
  label: "Noob" | "Intermediate" | "Veteran" | "OG";
  index: number;
};

export const TIERS: Tier[] = [
  { label: "Noob", index: 0 },
  { label: "Intermediate", index: 1 },
  { label: "Veteran", index: 2 },
  { label: "OG", index: 3 },
];

export function getTier(days: number): Tier {
  if (days >= 500) return TIERS[3];
  if (days >= 300) return TIERS[2];
  if (days >= 100) return TIERS[1];
  return TIERS[0];
}

export function daysSince(timestamp: number): number {
  const now = Date.now();
  const diff = now - timestamp;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
