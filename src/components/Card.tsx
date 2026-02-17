import { forwardRef } from "react";
import TierBar from "./TierBar";
import { type Tier } from "../lib/tiers";

type CardProps = {
  handle: string;
  days: number;
  tier: Tier;
  pfpUrl: string;
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ handle, days, tier, pfpUrl }, ref) => {
    return (
      <div
        ref={ref}
        className="w-[520px] bg-gradient-to-br from-stone-950 to-black border border-stone-800 rounded-2xl p-8 shadow-2xl"
      >
        {/* Top: PFP + info */}
        <div className="flex items-center gap-5 mb-8">
          <img
            src={pfpUrl}
            alt={handle}
            crossOrigin="anonymous"
            className="w-16 h-16 rounded-full border-2 border-stone-700 object-cover"
          />
          <div>
            <p className="text-stone-100 font-bold text-lg">@{handle}</p>
            <p className="text-stone-500 text-sm mt-1">
              Active Days on Hyperliquid
            </p>
            <p className="text-stone-100 text-3xl font-bold">{days}</p>
          </div>
        </div>

        {/* Tier bar */}
        <TierBar activeTier={tier} />

        {/* Logo */}
        <div className="mt-8 flex justify-center">
          <p className="text-stone-600 text-xs font-medium tracking-widest uppercase">
            Neura Vaults
          </p>
        </div>
      </div>
    );
  }
);

Card.displayName = "Card";
export default Card;
