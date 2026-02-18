export type Tier = {
  label: "Noob" | "Regular" | "Veteran" | "OG";
  index: number;
  color: string;
};

export const TIERS: Tier[] = [
  { label: "Noob", index: 0, color: "#ef4444" },
  { label: "Regular", index: 1, color: "#f97316" },
  { label: "Veteran", index: 2, color: "#22c55e" },
  { label: "OG", index: 3, color: "#eab308" },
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
