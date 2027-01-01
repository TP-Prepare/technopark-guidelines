import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "bun:test";
import { checkLinks, extractLinks, headingAnchors } from "./check-links.ts";
import { githubSlug } from "./slug.ts";

test("githubSlug: cyrillic and punctuation", () => {
  expect(githubSlug("Почему SameSite мало?")).toBe("почему-samesite-мало");
  expect(githubSlug("CORS и preflight: 204")).toBe("cors-и-preflight-204");
});

test("headingAnchors: duplicates get suffixes, code blocks ignored", () => {
  expect([...headingAnchors("# A\n## A\n```\n# B\n```\n")]).toEqual(["a", "a-1"]);
});

test("extractLinks: skips external and code", () => {
  const md = "[a](x.md) [e](https://e.com) [m](mailto:a@b.c)\n![i](img/p.png)\n`[c](code.md)`\n```\n[b](block.md)\n```\n[h](#top)\n";
  expect(extractLinks(md)).toEqual([
    { target: "x.md", line: 1 },
    { target: "img/p.png", line: 2 },
    { target: "#top", line: 7 },
  ]);
});

test("checkLinks: missing anchor in другом файле is reported with line", async () => {
  const docs: Record<string, string> = {
    "rk1/a.md": "# Заголовок\n\n[ok](b.md#раздел) [bad](b.md#нет)\n[self](#заголовок) [selfbad](#x)\n![i](missing.png) [d](../rk1)\n[gone](c.md)\n",
    "rk1/b.md": "## Раздел\n",
  };
  const present = new Set(["rk1/a.md", "rk1/b.md", "rk1"]);
  const result = await checkLinks(["rk1/a.md"], async (p) => docs[p] ?? "", (p) => present.has(p));
  expect(result).toEqual([
    "rk1/a.md:3 broken link b.md#нет",
    "rk1/a.md:4 broken link #x",
    "rk1/a.md:5 broken link missing.png",
    "rk1/a.md:6 broken link c.md",
  ]);
});

test("githubSlug: emphasis markers stripped, snake_case kept", () => {
  expect(githubSlug("_курсив_ и **жирный**")).toBe("курсив-и-жирный");
  expect(githubSlug("snake_case_name")).toBe("snake_case_name");
  expect(githubSlug("Set-Cookie и __Host-")).toBe("set-cookie-и-__host-");
  expect(githubSlug("Префикс __Secure- и __Host-")).toBe("префикс-__secure--и-__host-");
  expect(githubSlug("Кука `__Host-csrf`")).toBe("кука-__host-csrf");
});

test("checkLinks: README anchor resolves and missing question anchor is reported", async () => {
  const files = ["README.md", "rk-questions/README.md"];
  const pages = ["[РК](rk-questions/README.md#рк1)", "## РК1\n[РК](#рк2)"];
  expect(await checkLinks(files, async (p) => pages[files.indexOf(p)]!, (p) => files.includes(p)))
    .toEqual(["rk-questions/README.md:2 broken link #рк2"]);
});

test("links CLI: checks only README and questions, not unrelated Markdown", () => {
  const root = mkdtempSync(join(tmpdir(), "landing-links-"));
  try {
    const pages = {
      "README.md": "[РК](rk-questions/README.md#рк1)",
      "rk-questions/README.md": "## РК1\n",
      "rk1/unrelated.md": "[нет](missing.md)",
    };
    for (const [file, markdown] of Object.entries(pages)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), markdown);
    }
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, "check-links.ts")], {
      cwd: root,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.stderr.toString()).toBe("");
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe("links ok: 2 files\n");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("checkLinks: site-absolute links are skipped (verified on the built site)", async () => {
  const problems = await checkLinks(["a.md"], async () => "[главная](/technopark-guidelines/) [x](missing.md)\n", () => false);
  expect(problems).toEqual(["a.md:1 broken link missing.md"]);
});
