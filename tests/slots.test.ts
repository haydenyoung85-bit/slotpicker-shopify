import { describe, expect, it } from "vitest";
import { demoConfig } from "../src/lib/demo-data";
import { generateSlots } from "../src/lib/slots";

const config = demoConfig();

describe("slot generation", () => {
  it("creates hourly pickup slots inside operating hours", () => {
    const result = generateSlots({
      config,
      method: "pickup",
      date: "2026-12-26",
      plan: "growth",
      bookedByTime: {},
      now: new Date("2026-12-24T15:00:00.000Z"),
      locationId: "downtown",
    });
    expect(result.slots.map((slot) => slot.time)).toEqual([
      "08:00",
      "09:00",
      "10:00",
      "11:00",
      "12:00",
      "13:00",
      "14:00",
      "15:00",
    ]);
  });

  it("hides slots that fall inside lead time", () => {
    const result = generateSlots({
      config,
      method: "pickup",
      date: "2026-12-24",
      plan: "starter",
      bookedByTime: {},
      now: new Date("2026-12-24T16:00:00.000Z"),
      locationId: "downtown",
    });
    expect(result.slots.every((slot) => slot.time >= "12:00")).toBe(true);
  });

  it("returns no same-day slots after cutoff", () => {
    const result = generateSlots({
      config,
      method: "pickup",
      date: "2026-12-24",
      plan: "starter",
      bookedByTime: {},
      now: new Date("2026-12-24T20:30:00.000Z"),
      locationId: "downtown",
    });
    expect(result.slots).toHaveLength(0);
    expect(result.reason).toMatch(/cutoff/i);
  });

  it("returns no slots on blackout dates", () => {
    const result = generateSlots({
      config,
      method: "pickup",
      date: config.pickupBlackouts[0],
      plan: "starter",
      bookedByTime: {},
      now: new Date("2026-12-24T15:00:00.000Z"),
    });
    expect(result.slots).toHaveLength(0);
    expect(result.reason).toMatch(/blacked out/i);
  });

  it("marks a slot full when capacity is reached", () => {
    const result = generateSlots({
      config,
      method: "pickup",
      date: "2026-12-26",
      plan: "growth",
      bookedByTime: { "09:00": 6 },
      now: new Date("2026-12-24T15:00:00.000Z"),
      locationId: "downtown",
    });
    const slot = result.slots.find((item) => item.time === "09:00");
    expect(slot?.full).toBe(true);
    expect(slot?.remaining).toBe(0);
  });
});
