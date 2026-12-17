import { describe, expect, it } from "vitest";
import { helpCenterResources, navigationItems } from "./site";

describe("works nav entry", () => {
  it("has exactly one works entry pointing to the canonical /works", () => {
    const works = navigationItems.filter((item) => item.label === "游戏");
    expect(works).toHaveLength(1);
    expect(works[0].href).toBe("/works");
    expect(navigationItems.some((item) => item.href === "/community")).toBe(false);
    expect(navigationItems.some((item) => item.href === "/vibe-coding")).toBe(false);
  });

  it("keeps tutorials and tools out of the nav and lists them in the help center", () => {
    expect(navigationItems.some((item) => item.href === "/help" && item.primary)).toBe(true);
    expect(navigationItems.some((item) => item.group === "tutorials")).toBe(false);
    expect(navigationItems.some((item) => item.href === "/vibe-coding/prompt-library/")).toBe(false);
    const labels = helpCenterResources.flatMap((group) => group.items.map((item) => item.label));
    expect(labels).toEqual(
      expect.arrayContaining(["提示词模板库", "焚诀", "博客", "Agent 提示词模板生成器", "中转站"]),
    );
  });
});
