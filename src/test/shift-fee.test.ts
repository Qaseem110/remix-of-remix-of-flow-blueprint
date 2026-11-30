import { describe, expect, it } from "vitest";
import { shiftFee, validateShifts } from "@/lib/schedule";
const av = { days: [1], start: "09:00", end: "17:00", duration: 15, weeklyShifts: { "1": [{ start: "09:00", end: "12:00", capacity: 5, fee: 0 }, { start: "14:00", end: "17:00", capacity: 5 }] } };
describe("shift prices", () => {
  it("zero-price shift is free", () => expect(shiftFee(av, "2026-12-07", "10:00", 1500)).toBe(0));
  it("shift without price uses doctor fee", () => expect(shiftFee(av, "2026-12-07", "15:00", 1500)).toBe(1500));
  it("negative price rejected", () => expect(() => validateShifts([{ start: "09:00", end: "10:00", capacity: 2, fee: -1 }])).toThrow());
});
