import { localVibeCodingProjects } from "./content";

export const brandDigits = "4399123".split("").map((value, index) => ({
  value,
  index,
}));

export const navigationItems = [
  {
    label: "作品",
    href: "/works",
    primary: true,
  },
  {
    label: "社区",
    href: "/community",
    primary: true,
  },
  {
    label: "博客",
    href: "/blog",
    primary: true,
  },
  {
    label: "帮助中心",
    href: "/help",
    primary: true,
  },
];

export const helpCenterResources = [
  {
    id: "tutorials",
    eyebrow: "Tutorials",
    title: "教程",
    items: [
      {
        label: "提示词模板库",
        href: "/vibe-coding/prompt-library/",
      },
      {
        label: "如何使用 Codex 教学手册",
        href: "/vibe-coding/codex-tutorial/",
      },
      {
        label: "ChatGPT 橙皮书",
        href: "https://bozhoudev.github.io/codex-orange-book/",
        external: true,
      },
      {
        label: "焚诀",
        href: "https://fenjue.org/",
        external: true,
      },
    ],
  },
  {
    id: "tools",
    eyebrow: "Tools",
    title: "工具",
    items: [
      {
        label: "Agent 提示词模板生成器",
        href: "/vibe-coding/agent-prompt-template/",
      },
      {
        label: "OpenClaw 第三方 API 配置生成器",
        href: "/vibe-coding/openclaw-easy-config/",
      },
      {
        label: "图片画布",
        href: "https://i.shinemoon.com/",
        external: true,
      },
      {
        label: "中转站",
        href: "https://shinemoon.com/",
        external: true,
      },
    ],
  },
];

export const vibeCodingProjects = localVibeCodingProjects;

export const featuredProject = vibeCodingProjects[0];
