import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

test("builds a static Vite site", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  const info = await stat(new URL("../dist/assets", import.meta.url));

  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /type="module"[^>]+assets\//);
  assert.equal(info.isDirectory(), true);
});

test("contains both local vocabulary sets and the expanded synonym meaning", async () => {
  const source = await readFile(new URL("../src/vocabulary.ts", import.meta.url), "utf8");

  assert.match(source, /export const coreWords/);
  assert.match(source, /export const summaryWords/);
  assert.match(source, /commonMeaning/);
  assert.match(source, /"word"\s*:\s*"abandon"/);
});

test("supports reviewing the words marked unknown in both libraries", async () => {
  const source = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");

  assert.match(source, /function WrongReview/);
  assert.match(source, /getCoreWrongCards/);
  assert.match(source, /getSummaryWrongCards/);
  assert.match(source, /点击背错词/);
  assert.match(source, /点击进入错词背诵/);
});
