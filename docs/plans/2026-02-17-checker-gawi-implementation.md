# Checker Gawi Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Neura Vaults Hyperliquid OG checker that generates shareable cards showing how long a user has been on Hyperliquid.

**Architecture:** Vite + React SPA with two routes (Landing, Result). Client-side only - calls Hyperliquid API directly from browser. Card rendered as HTML/CSS, converted to PNG via html2canvas for sharing.

**Tech Stack:** Vite, React 18, TypeScript, React Router v6, Tailwind CSS v4, html2canvas

---

### Task 1: Scaffold Vite + React project

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

**Step 1: Create Vite project**

Run:
```bash
cd /Users/fran/projects/checker-gawi
npm create vite@latest . -- --template react-ts
```

**Step 2: Install dependencies**

Run:
```bash
npm install react-router-dom html2canvas
npm install -D tailwindcss @tailwindcss/vite
```

**Step 3: Configure Tailwind**

Replace `src/index.css` with:
```css
@import "tailwindcss";
```

Update `vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**Step 4: Set up React Router in App.tsx**

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Result from "./pages/Result";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/result/:address" element={<Result />} />
      </Routes>
    </BrowserRouter>
  );
}
```

**Step 5: Create placeholder pages**

Create `src/pages/Landing.tsx`:
```tsx
export default function Landing() {
  return <div className="min-h-screen bg-black text-white">Landing</div>;
}
```

Create `src/pages/Result.tsx`:
```tsx
export default function Result() {
  return <div className="min-h-screen bg-black text-white">Result</div>;
}
```

**Step 6: Verify dev server runs**

Run: `npm run dev`
Expected: App loads at localhost:5173, shows "Landing"

**Step 7: Commit**

```bash
git add -A
git commit -m "feat: scaffold vite + react + tailwind + router"
```

---

### Task 2: Tier logic and Hyperliquid API service

**Files:**
- Create: `src/lib/tiers.ts`
- Create: `src/lib/hyperliquid.ts`
- Create: `src/lib/__tests__/tiers.test.ts`
- Create: `src/lib/__tests__/hyperliquid.test.ts`

**Step 1: Install vitest**

Run:
```bash
npm install -D vitest
```

Add to `package.json` scripts: `"test": "vitest run"`

**Step 2: Write failing tests for tier logic**

Create `src/lib/__tests__/tiers.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { getTier, type Tier } from "../tiers";

describe("getTier", () => {
  it("returns Noob for 0 days", () => {
    expect(getTier(0)).toEqual({ label: "Noob", index: 0 });
  });

  it("returns Noob for 99 days", () => {
    expect(getTier(99)).toEqual({ label: "Noob", index: 0 });
  });

  it("returns Intermediate for 100 days", () => {
    expect(getTier(100)).toEqual({ label: "Intermediate", index: 1 });
  });

  it("returns Intermediate for 299 days", () => {
    expect(getTier(299)).toEqual({ label: "Intermediate", index: 1 });
  });

  it("returns Veteran for 300 days", () => {
    expect(getTier(300)).toEqual({ label: "Veteran", index: 2 });
  });

  it("returns Veteran for 499 days", () => {
    expect(getTier(499)).toEqual({ label: "Veteran", index: 2 });
  });

  it("returns OG for 500 days", () => {
    expect(getTier(500)).toEqual({ label: "OG", index: 3 });
  });

  it("returns OG for 999 days", () => {
    expect(getTier(999)).toEqual({ label: "OG", index: 3 });
  });
});
```

**Step 3: Run test to verify it fails**

Run: `npm test`
Expected: FAIL - module not found

**Step 4: Implement tier logic**

Create `src/lib/tiers.ts`:
```ts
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
```

**Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: All 8 tests PASS

**Step 6: Write Hyperliquid API service**

Create `src/lib/hyperliquid.ts`:
```ts
const API_URL = "https://api.hyperliquid.xyz/info";

// Hyperliquid mainnet launch ~late Feb 2023
const HL_LAUNCH_TS = 1677628800000; // 2023-03-01T00:00:00Z

type LedgerEntry = {
  time: number;
  hash: string;
  delta: { type: string; usdc?: string };
};

export async function getFirstActivityTimestamp(
  address: string
): Promise<number | null> {
  // Try non-funding ledger updates (deposits, withdrawals, transfers)
  const ledgerRes = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "userNonFundingLedgerUpdates",
      user: address,
      startTime: HL_LAUNCH_TS,
    }),
  });

  const ledger: LedgerEntry[] = await ledgerRes.json();

  if (ledger.length > 0) {
    return ledger[0].time;
  }

  // Fallback: check earliest fills
  const fillsRes = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "userFillsByTime",
      user: address,
      startTime: HL_LAUNCH_TS,
      aggregateByTime: false,
    }),
  });

  const fills = await fillsRes.json();

  if (fills.length > 0) {
    return fills[0].time;
  }

  return null;
}
```

**Step 7: Write test for hyperliquid service**

Create `src/lib/__tests__/hyperliquid.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getFirstActivityTimestamp } from "../hyperliquid";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("getFirstActivityTimestamp", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("returns earliest ledger timestamp", async () => {
    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve([{ time: 1690000000000, hash: "0x1", delta: { type: "deposit", usdc: "100" } }]),
    });

    const result = await getFirstActivityTimestamp("0xabc");
    expect(result).toBe(1690000000000);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("falls back to fills when no ledger entries", async () => {
    mockFetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({
        json: () => Promise.resolve([{ time: 1695000000000 }]),
      });

    const result = await getFirstActivityTimestamp("0xabc");
    expect(result).toBe(1695000000000);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("returns null when no activity found", async () => {
    mockFetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) });

    const result = await getFirstActivityTimestamp("0xabc");
    expect(result).toBeNull();
  });
});
```

**Step 8: Run all tests**

Run: `npm test`
Expected: All tests PASS

**Step 9: Commit**

```bash
git add src/lib/
git commit -m "feat: add tier logic and hyperliquid API service with tests"
```

---

### Task 3: Landing page

**Files:**
- Modify: `src/pages/Landing.tsx`
- Create: `src/assets/neura-logo.svg` (placeholder - needs real logo)

**Step 1: Implement Landing page**

Replace `src/pages/Landing.tsx`:
```tsx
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
          placeholder="@handle"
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
```

**Step 2: Verify in browser**

Run: `npm run dev`
Expected: Dark landing page with form, inputs, and Check button

**Step 3: Commit**

```bash
git add src/pages/Landing.tsx
git commit -m "feat: implement landing page with form"
```

---

### Task 4: Result card component

**Files:**
- Create: `src/components/Card.tsx`
- Create: `src/components/TierBar.tsx`

**Step 1: Create TierBar component**

Create `src/components/TierBar.tsx`:
```tsx
import { TIERS, type Tier } from "../lib/tiers";

export default function TierBar({ activeTier }: { activeTier: Tier }) {
  return (
    <div className="flex gap-1 w-full">
      {TIERS.map((tier) => (
        <div
          key={tier.index}
          className={`flex-1 py-2 rounded text-center text-xs font-semibold transition-all ${
            tier.index === activeTier.index
              ? "bg-stone-100 text-black"
              : "bg-stone-800/50 text-stone-600"
          }`}
        >
          {tier.label}
        </div>
      ))}
    </div>
  );
}
```

**Step 2: Create Card component**

Create `src/components/Card.tsx`:
```tsx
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
```

**Step 3: Verify components render**

Temporarily import Card in Result page to check. Visual QA in browser.

**Step 4: Commit**

```bash
git add src/components/
git commit -m "feat: add Card and TierBar components"
```

---

### Task 5: Result page with API integration

**Files:**
- Modify: `src/pages/Result.tsx`

**Step 1: Implement Result page**

Replace `src/pages/Result.tsx`:
```tsx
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
      if (blob) navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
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
        <Link to="/" className="text-stone-400 hover:text-stone-200 underline">
          Try another address
        </Link>
      </div>
    );
  }

  const tier = getTier(days!);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 px-4">
      <Card ref={cardRef} handle={handle} days={days!} tier={tier} pfpUrl={pfpUrl} />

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

      <Link to="/" className="text-stone-600 text-sm hover:text-stone-400 transition-colors">
        Check another address
      </Link>
    </div>
  );
}
```

**Step 2: Test full flow in browser**

Run: `npm run dev`
Test: Enter handle + address on landing, verify redirect, card render, buttons work

**Step 3: Commit**

```bash
git add src/pages/Result.tsx
git commit -m "feat: implement result page with API integration and share actions"
```

---

### Task 6: Add Neura logo asset and polish

**Files:**
- Create: `src/assets/neura-logo.svg`
- Modify: `src/components/Card.tsx` (add real logo)
- Modify: `src/pages/Landing.tsx` (add logo)
- Modify: `index.html` (title, favicon, Inter font)

**Step 1: Update index.html**

Add Inter font and meta tags:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Check how long you've been on Hyperliquid - powered by Neura Vaults" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <title>Hyperliquid OG Checker | Neura Vaults</title>
  </head>
  <body class="font-[Inter]">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 2: Add Neura logo SVG**

Note: Need the actual Neura Vaults logo SVG from user. For now create a text placeholder that can be swapped.

**Step 3: Update Card to use logo import**

Replace the text-only "Neura Vaults" footer in Card.tsx with an `<img>` tag using the logo asset once available.

**Step 4: Visual QA in browser**

Verify: fonts load, logo shows, everything aligned, dark aesthetic is consistent

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Inter font, meta tags, and Neura logo placeholder"
```

---

### Task 7: Final QA and edge cases

**Files:**
- Possibly modify: `src/pages/Result.tsx`, `src/lib/hyperliquid.ts`

**Step 1: Test edge cases**

- Invalid address -> should show error on landing (validation)
- Address with no HL activity -> should show "No activity found" on result page
- Unavatar fails -> PFP should gracefully fallback (add `onError` to img)
- Share on X -> verify tweet text and URL are correct
- Save/Copy -> verify PNG output looks correct

**Step 2: Add PFP fallback**

In Card.tsx, add `onError` handler on the `<img>` to show a default avatar placeholder.

**Step 3: Run all tests**

Run: `npm test`
Expected: All tests pass

**Step 4: Final commit**

```bash
git add -A
git commit -m "fix: add edge case handling and PFP fallback"
```
