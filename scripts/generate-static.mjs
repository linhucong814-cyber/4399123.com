import { retiredWorkSlugs } from "./retired-works.mjs";
import { promises as fs } from "node:fs";
import path from "node:path";
import { absoluteUrl, contentUrl, readContent, siteDescription, siteUrl } from "./content-utils.mjs";

const root = process.cwd();
const publicDir = path.join(root, "public");
const items = await readContent(root);
const now = new Date().toISOString();

await fs.mkdir(publicDir, { recursive: true });

await fs.writeFile(
  path.join(publicDir, "rss.xml"),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>4399123</title>",
    `    <link>${siteUrl}</link>`,
    `    <description>${siteDescription}</description>`,
    "    <language>zh-CN</language>",
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />`,
    ...items
      .filter((item) => item.category !== "projects")
      .map((item) =>
        [
          "    <item>",
          `      <title><![CDATA[${item.title}]]></title>`,
          `      <link>${absoluteUrl(contentUrl(item))}</link>`,
          `      <guid>${absoluteUrl(contentUrl(item))}</guid>`,
          `      <pubDate>${new Date(item.date).toUTCString()}</pubDate>`,
          `      <description><![CDATA[${item.summary}]]></description>`,
          "    </item>",
        ].join("\n"),
      ),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n"),
);

console.log("Generated RSS; final HTML build generates robots.txt and sitemap-static.xml.");
