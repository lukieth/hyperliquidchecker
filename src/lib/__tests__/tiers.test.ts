import { describe, it, expect } from "vitest";
import { getTier } from "../tiers";

describe("getTier", () => {
  it("returns Noob for 0 days", () => {
    expect(getTier(0)).toEqual({ label: "Noob", index: 0, color: "#ef4444" });
  });

  it("returns Noob for 99 days", () => {
    expect(getTier(99)).toEqual({ label: "Noob", index: 0, color: "#ef4444" });
  });

  it("returns Regular for 100 days", () => {
    expect(getTier(100)).toEqual({ label: "Regular", index: 1, color: "#f97316" });
  });

  it("returns Regular for 299 days", () => {
    expect(getTier(299)).toEqual({ label: "Regular", index: 1, color: "#f97316" });
  });

  it("returns Veteran for 300 days", () => {
    expect(getTier(300)).toEqual({ label: "Veteran", index: 2, color: "#22c55e" });
  });

  it("returns Veteran for 499 days", () => {
    expect(getTier(499)).toEqual({ label: "Veteran", index: 2, color: "#22c55e" });
  });

  it("returns OG for 500 days", () => {
    expect(getTier(500)).toEqual({ label: "OG", index: 3, color: "#eab308" });
  });

  it("returns OG for 999 days", () => {
    expect(getTier(999)).toEqual({ label: "OG", index: 3, color: "#eab308" });
  });
});
