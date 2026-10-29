import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const dir = resolve(__dirname, "../../public/assets/works/og");

describe("work share cards", () => {
  it("lists only cards that exist, as 1200x630 JPEGs", () => {
    const { slugs } = JSON.parse(readFileSync(resolve(dir, "index.json"), "utf8"));
    expect(slugs.length).toBeGreaterThanOrEqual(40);
    for (const slug of ["antventure", "naituan", "neon-life", "prompt-library"]) expect(slugs).toContain(slug);
    for (const slug of slugs) {
      const buf = readFileSync(resolve(dir, `${slug}.jpg`));
      expect(buf[0] === 0xff && buf[1] === 0xd8, slug).toBe(true);
      // first SOFn segment carries height/width
      let i = 2;
      while (i < buf.length && !(buf[i] === 0xff && buf[i + 1] >= 0xc0 && buf[i + 1] <= 0xc2)) i += 2 + buf.readUInt16BE(i + 2);
      expect([buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)], slug).toEqual([1200, 630]);
      expect(buf.length, slug).toBeLessThan(300 * 1024);
    }
  });

  it("has no stray card files", () => {
    const { slugs } = JSON.parse(readFileSync(resolve(dir, "index.json"), "utf8"));
    const files = readdirSync(dir).filter((f) => f !== "index.json").map((f) => f.replace(/\.jpg$/, ""));
    expect(files.sort()).toEqual([...slugs].sort());
  });
});
