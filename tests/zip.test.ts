import { describe, expect, it } from "vitest";
import { isZipAllowed } from "../src/lib/zip";

describe("ZIP validation", () => {
  const allowed = "74501, 74502, 745";

  it("matches exact ZIP codes", () => {
    expect(isZipAllowed("74501", allowed)).toBe(true);
    expect(isZipAllowed("74502", allowed)).toBe(true);
  });

  it("matches ZIP prefixes", () => {
    expect(isZipAllowed("74599", allowed)).toBe(true);
    expect(isZipAllowed("74501-1234", "74501")).toBe(true);
  });

  it("rejects ZIPs outside the delivery area", () => {
    expect(isZipAllowed("10001", allowed)).toBe(false);
    expect(isZipAllowed("", allowed)).toBe(false);
  });
});
