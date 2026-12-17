import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safeNextPath";

const origin = "https://4399123.com";

describe("safeNextPath", () => {
  it("keeps a same-site path", () => {
    expect(safeNextPath("/works?tag=game#top", origin)).toBe("/works?tag=game#top");
  });

  it("rejects off-site and protocol-relative values", () => {
    expect(safeNextPath("https://evil.example/phish", origin)).toBe("/account");
    expect(safeNextPath("//evil.example", origin)).toBe("/account");
    expect(safeNextPath("/\\evil.example", origin)).toBe("/account");
    expect(safeNextPath("/login\nSet-Cookie", origin)).toBe("/account");
  });
});
