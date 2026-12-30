import { describe, expect, it } from "vitest";
import { parseChecks } from "@/lib/device-storage";
describe("ingredient checks saved on the device", () => {
  it("restores saved ingredient positions", () => { expect([...parseChecks('[0,2,4]',5)]).toEqual([0,2,4]); });
  it("ignores invalid and out-of-range positions", () => { expect([...parseChecks('[0,-1,4,5,"2",1.5]',5)]).toEqual([0,4]); });
  it("survives corrupt storage", () => { expect([...parseChecks('broken',5)]).toEqual([]); expect([...parseChecks(null,5)]).toEqual([]); });
});
