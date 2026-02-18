import { forwardRef, useState } from "react";
import TierBar from "./TierBar";
import { type Tier } from "../lib/tiers";
import logo from "../assets/logo.webp";
import cardBg from "../assets/card-bg.jpeg";

type CardProps = {
  handle: string;
  days: number;
  tier: Tier;
  pfpUrl: string;
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ handle, days, tier, pfpUrl }, ref) => {
    const [pfpError, setPfpError] = useState(false);

    return (
      <div
        ref={ref}
        className="w-[520px] relative overflow-hidden border border-stone-800 rounded-2xl p-8 shadow-2xl"
        style={{ background: "#000" }}
      >
        {/* Background image */}
        {/* Background image with dark overlay */}
        <img
          src={cardBg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* PFP+handle left, days center, logo right */}
        <div className="relative flex items-center justify-between mb-8">
          <div className="flex flex-col items-center">
            {pfpError ? (
              <div className="w-16 h-16 rounded-full border-2 border-stone-700 bg-stone-800 flex items-center justify-center text-stone-500 text-xl font-bold">
                {handle.charAt(0).toUpperCase()}
              </div>
            ) : (
              <img
                src={pfpUrl}
                alt={handle}
                crossOrigin="anonymous"
                onError={() => setPfpError(true)}
                className="w-16 h-16 rounded-full border-2 border-stone-700 object-cover"
              />
            )}
            <p className="text-stone-100 font-bold text-lg mt-2">@{handle}</p>
          </div>

          <div className="text-center flex-1">
            <p className="text-stone-100 text-5xl font-bold">{days}</p>
            <p className="text-stone-500 text-sm mt-1">days on HyperLiquid</p>
          </div>

          <img src={logo} alt="Neura Vaults" className="h-12 self-start -mt-4 -mr-4" />
        </div>

        {/* Tier bar */}
        <div className="relative">
          <TierBar activeTier={tier} />
        </div>
      </div>
    );
  }
);

Card.displayName = "Card";
export default Card;
