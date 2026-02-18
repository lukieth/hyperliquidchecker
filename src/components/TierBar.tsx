import { TIERS, type Tier } from "../lib/tiers";

export default function TierBar({ activeTier }: { activeTier: Tier }) {
  return (
    <div className="flex gap-1 w-full">
      {TIERS.map((tier) => (
        <div
          key={tier.index}
          className={`flex-1 py-2 rounded text-center text-xs font-semibold transition-all ${
            tier.index === activeTier.index
              ? "text-black"
              : "bg-stone-800/50 text-stone-600"
          }`}
          style={
            tier.index === activeTier.index
              ? { backgroundColor: activeTier.color }
              : undefined
          }
        >
          {tier.label}
        </div>
      ))}
    </div>
  );
}
