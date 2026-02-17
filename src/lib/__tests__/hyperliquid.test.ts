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
      json: () =>
        Promise.resolve([
          {
            time: 1690000000000,
            hash: "0x1",
            delta: { type: "deposit", usdc: "100" },
          },
        ]),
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
