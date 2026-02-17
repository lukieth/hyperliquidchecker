import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import html2canvas from "html2canvas";
import Card from "../components/Card";
import { getFirstActivityTimestamp } from "../lib/hyperliquid";
import { getTier, daysSince } from "../lib/tiers";

export default function Result() {
  const { address } = useParams<{ address: string }>();
  const [searchParams] = useSearchParams();
  const handle = searchParams.get("handle") ?? "";
  const cardRef = useRef<HTMLDivElement>(null);

  const [days, setDays] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pfpUrl = `https://unavatar.io/x/${handle}`;

  useEffect(() => {
    if (!address) return;

    getFirstActivityTimestamp(address)
      .then((timestamp) => {
        if (timestamp === null) {
          setError("No Hyperliquid activity found for this address");
        } else {
          setDays(daysSince(timestamp));
        }
      })
      .catch(() => setError("Failed to fetch data from Hyperliquid"))
      .finally(() => setLoading(false));
  }, [address]);

  async function captureCard(): Promise<HTMLCanvasElement | null> {
    if (!cardRef.current) return null;
    return html2canvas(cardRef.current, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
    });
  }

  async function handleSave() {
    const canvas = await captureCard();
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `hyperliquid-og-${handle}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function handleCopy() {
    const canvas = await captureCard();
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob)
        navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
    });
  }

  function handleShare() {
    const url = window.location.href;
    const text = `I've been on Hyperliquid for ${days} days! Check yours:`;
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank"
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-stone-500 animate-pulse">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-red-400">{error}</p>
        <Link
          to="/"
          className="text-stone-400 hover:text-stone-200 underline"
        >
          Try another address
        </Link>
      </div>
    );
  }

  const tier = getTier(days!);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 px-4">
      <Card
        ref={cardRef}
        handle={handle}
        days={days!}
        tier={tier}
        pfpUrl={pfpUrl}
      />

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-stone-900 border border-stone-700 rounded-lg text-stone-300 text-sm font-medium hover:bg-stone-800 transition-colors cursor-pointer"
        >
          Save
        </button>
        <button
          onClick={handleCopy}
          className="px-5 py-2.5 bg-stone-900 border border-stone-700 rounded-lg text-stone-300 text-sm font-medium hover:bg-stone-800 transition-colors cursor-pointer"
        >
          Copy
        </button>
        <button
          onClick={handleShare}
          className="px-5 py-2.5 bg-stone-100 text-black rounded-lg text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
        >
          Share on X
        </button>
      </div>

      <Link
        to="/"
        className="text-stone-600 text-sm hover:text-stone-400 transition-colors"
      >
        Check another address
      </Link>
    </div>
  );
}
