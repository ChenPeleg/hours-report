import { describe, it } from "node:test";
import assert from "node:assert";
import { gitLogArgs } from "../../src/core/gitLogbuildLogCommand.js";

describe("git log arguments", () => {
  it("extends plain dates to cover the whole day", () => {
    const args = gitLogArgs("a@b.co", "2026-11-01", "2026-11-30");
    assert.ok(args.includes("--since=2026-11-01T00:00:00"));
    assert.ok(args.includes("--until=2026-11-30T23:59:59"));
  });
  it("leaves other date formats as they are", () => {
    const args = gitLogArgs("a@b.co", "2 weeks ago", "2026-11-30T12:00");
    assert.ok(args.includes("--since=2 weeks ago"));
    assert.ok(args.includes("--until=2026-11-30T12:00"));
  });
});
