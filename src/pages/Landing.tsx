import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const [handle, setHandle] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanHandle = handle.replace(/^@/, "").trim();
    if (!cleanHandle) {
      setError("Enter your Twitter handle");
      return;
    }

    const cleanAddress = address.trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(cleanAddress)) {
      setError("Enter a valid EVM address");
      return;
    }

    navigate(`/result/${cleanAddress}?handle=${cleanHandle}`);
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-stone-100 tracking-tight">
          Hyperliquid OG Checker
        </h1>
        <p className="text-stone-500 mt-2">
          Check how long you've been on Hyperliquid
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <input
          type="text"
          placeholder="X / Twitter @handle"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          className="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-3 text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-stone-600 transition-colors"
        />
        <input
          type="text"
          placeholder="0x..."
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full bg-stone-950 border border-stone-800 rounded-lg px-4 py-3 text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-stone-600 transition-colors"
        />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          className="w-full bg-stone-100 text-black font-semibold rounded-lg py-3 hover:bg-white transition-colors cursor-pointer"
        >
          Check
        </button>
      </form>

      <div className="mt-16 opacity-40">
        <p className="text-stone-500 text-xs">Powered by Neura Vaults</p>
      </div>
    </div>
  );
}
