import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkLanding, checkSite } from "./check-site.ts";

const dist = "scripts/fixtures/site-dist";

test("checkSite: reports only broken links and images", () =>
  expect(checkSite(dist, "/b/")).toEqual([
    "bad.html: битая ссылка /b/README",
    "bad.html: битая ссылка /b/rk1/csrf#нет-такого",
    "bad.html: нет картинки /b/assets/y.png",
    "bad.html: битая ссылка ./rk1/csrf#нет-такого-относительно",
    "bad.html: битая ссылка #нет-на-странице",
    "bad.html: битая ссылка ../выше-базы",
    "bad.html: битая ссылка /other/page",
    "bad.html: нет картинки rk1/missing.png",
  ]));

test("checkSite: percent-encoded anchor with __host- resolves", () => {
  expect(checkSite(dist, "/b/").filter((p) => p.startsWith("rk1/index.html"))).toEqual([]);
});

test("checkSite: relative links, same-page anchors and ../ resolve against the page URL", () => {
  expect(checkSite(dist, "/b/").filter((p) => p.startsWith("rk1/csrf.html"))).toEqual([]);
});

test("checkSite: 404.html is not a page, external and data: URIs are ignored", () => {
  expect(checkSite(dist, "/b/").filter((p) => p.startsWith("index.html"))).toEqual([]);
});

let landingDist: string;

function writePage(page: string, html: string): void {
  const file = join(landingDist, page);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

beforeEach(() => {
  landingDist = mkdtempSync(join(tmpdir(), "landing-site-"));
  writePage("index.html", '<a href="https://github.com/TP-Prepare/technopark-guidelines">GitHub</a>');
  writePage("rk-questions/index.html", '<a href="../">Вопросы к РК</a>');
  writePage("404.html", '<a href="/technopark-guidelines/">На главную</a>');
});

afterEach(() => {
  rmSync(landingDist, { recursive: true, force: true });
});

test("checkLanding: accepts the landing, compatibility route and standard 404", () => {
  expect(checkLanding(landingDist)).toEqual([]);
  expect(checkSite(landingDist, "/technopark-guidelines/")).toEqual([]);
});

for (const page of ["index.html", "rk-questions/index.html"]) {
  test(`checkLanding: reports missing ${page}`, () => {
    rmSync(join(landingDist, page));
    expect(checkLanding(landingDist).join("\n")).toContain(page);
  });
}

test("checkLanding: rejects an empty site without reading a missing landing", () => {
  rmSync(landingDist, { recursive: true });
  mkdirSync(landingDist);
  const problems = checkLanding(landingDist).join("\n");
  expect(problems).toContain("index.html");
  expect(problems).toContain("rk-questions/index.html");
});

for (const page of ["rk1/index.html", "tools/index.html", "docs/plan.html"]) {
  test(`checkLanding: rejects unpublished page ${page}`, () => {
    writePage(page, "<h1>Лишняя страница</h1>");
    expect(checkLanding(landingDist).join("\n")).toContain(page);
  });
}

for (const html of [
  '<a href="https://github.com/other/repository">GitHub</a>',
  '<link href="https://github.com/TP-Prepare/technopark-guidelines">',
  '<a data-href="https://github.com/TP-Prepare/technopark-guidelines">GitHub</a>',
]) {
  test(`checkLanding: requires a repository anchor, not ${html}`, () => {
    writePage("index.html", html);
    const problems = checkLanding(landingDist).join("\n");
    expect(problems).toContain("index.html");
    expect(problems).toContain("https://github.com/TP-Prepare/technopark-guidelines");
  });
}
