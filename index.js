import { writeFileSync, appendFileSync } from "node:fs";
import Parser from "rss-parser";

const BLOG_RSS = "https://place0.tistory.com/rss";
const MAX_POSTS = 10;

const header = `# Gostory

My Tistory blog posts archive & automated publishing repository

## 📕 Latest Blog Posts
`;

const parser = new Parser({
  headers: { Accept: "application/rss+xml, application/xml, text/xml; q=0.1" },
});

const clean = (s) =>
  String(s ?? "").replace(/\r?\n/g, " ").replace(/([[\]])/g, "\\$1").trim();

try {
  const feed = await parser.parseURL(BLOG_RSS);
  const items = feed.items.slice(0, MAX_POSTS);

  if (items.length === 0) {
    throw new Error("RSS에서 글을 하나도 가져오지 못했습니다");
  }

  const list = items.map((i) => `- [${clean(i.title)}](${i.link})`).join("\n");
  writeFileSync("README.md", `${header}\n${list}\n`, "utf8");

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `latest=${clean(items[0].title)}\n`);
  }

  console.log(`${items.length}개 글 반영 완료`);
  console.log(`최신 글: ${items[0].title}`);
} catch (e) {
  console.error("실패:", e.message);
  process.exit(1);
}