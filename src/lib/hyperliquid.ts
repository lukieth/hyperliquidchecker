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
