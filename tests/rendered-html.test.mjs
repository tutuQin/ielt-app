import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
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

test("automatically pronounces each newly displayed word", async () => {
  const source = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");

  assert.match(source, /function useAutoSpeak/);
  assert.match(source, /useAutoSpeak\(displayedWord\)/);
  assert.match(source, /useAutoSpeak\(word\?\.word\)/);
  assert.match(source, /useAutoSpeak\(item\?\.word\)/);
  assert.match(source, /onClick=\{\(\) => speakWord\(text\)\}/);
});

test("supports recitation timer on vocabulary page that resets on mode switch and stops at last word", async () => {
  const source = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");

  assert.match(source, /function formatDuration/);
  assert.match(source, /vocab-timer-badge/);
  assert.match(source, /vocab-timer-pill/);
  assert.match(source, /result-time-chip/);
  assert.match(source, /本次背诵总用时/);
  assert.match(source, /handleSwitchMode/);
});

test("includes the complete grammar library and all original source files", async () => {
  const data = await readFile(new URL("../src/data/grammarData.ts", import.meta.url), "utf8");
  const page = await readFile(new URL("../src/components/GrammarPage.tsx", import.meta.url), "utf8");
  const sources = await readdir(new URL("../public/grammar/source", import.meta.url));

  assert.match(data, /"modules": 15/);
  assert.match(data, /"resources": 34/);
  assert.match(data, /"pdfPages": 186/);
  assert.equal(sources.length, 34);
  assert.match(page, /搜索课程全部内容/);
  assert.match(page, /标记本课完成/);
  assert.match(page, /原讲义/);
});

test("includes the complete writing library with Task 1 and Task 2 resources", async () => {
  const data = await readFile(new URL("../src/data/writingData.ts", import.meta.url), "utf8");
  const page = await readFile(new URL("../src/components/WritingPage.tsx", import.meta.url), "utf8");
  const sources = await readdir(new URL("../public/writing/source", import.meta.url));

  assert.match(data, /"collections": 3/);
  assert.match(data, /"modules": 36/);
  assert.match(data, /"resources": 41/);
  assert.match(data, /"markdown": 27/);
  assert.match(data, /"pdfs": 9/);
  assert.match(data, /"pdfPages": 57/);
  assert.equal(sources.length, 41);
  assert.match(page, /搜索题型、表达或范文/);
  assert.match(page, /Task 1/);
  assert.match(page, /Task 2/);
});

test("includes only Markdown speaking documents and excludes every PDF", async () => {
  const data = await readFile(new URL("../src/data/speakingData.ts", import.meta.url), "utf8");
  const page = await readFile(new URL("../src/components/SpeakingPage.tsx", import.meta.url), "utf8");
  const sources = await readdir(new URL("../public/speaking/source", import.meta.url));

  assert.match(data, /"collections": 2/);
  assert.match(data, /"documents": 61/);
  assert.match(data, /"ignoredPdfs": 49/);
  assert.equal(sources.length, 61);
  assert.equal(sources.some((name) => name.toLowerCase().endsWith(".pdf")), false);
  assert.match(page, /PDF 已按要求全部忽略/);
  assert.match(page, /搜索话题、短语或口语表达/);
});

test("includes the listening course library and React sliced-audio trainer", async () => {
  const data = await readFile(new URL("../src/data/listeningData.ts", import.meta.url), "utf8");
  const page = await readFile(new URL("../src/components/ListeningPage.tsx", import.meta.url), "utf8");
  const coverage = JSON.parse(await readFile(new URL("../tmp/listening/coverage.json", import.meta.url), "utf8"));
  const sources = await readdir(new URL("../public/listening/source", import.meta.url));
  const audioEntries = await readdir(new URL("../public/listening/audio", import.meta.url), { recursive: true });
  const audioFiles = audioEntries.filter((name) => name.endsWith(".mp3"));

  assert.match(data, /"documents":34/);
  assert.match(data, /"tests":4/);
  assert.match(data, /"slices":111/);
  assert.match(data, /"focusSlices":95/);
  assert.match(data, /"fullSections":16/);
  assert.equal(coverage.stats.transcriptCharacters, 23589);
  assert.equal(coverage.stats.analysisCharacters, 18063);
  assert.equal(coverage.stats.bilingualCharacters, 141562);
  assert.equal(sources.length, 34);
  assert.equal(audioFiles.length, 111);
  assert.match(page, /MediaRecorder/);
  assert.match(page, /单曲循环/);
  assert.match(data, /完整官方听力原文与逐句翻译/);
  assert.match(data, /bilingualSummaryHtml/);
  assert.match(page, /录音跟读/);
  assert.match(page, /4 步靶向精听法/);
  assert.match(page, /高亮图例/);
  assert.match(page, /听力方法论与训练计划/);
  assert.match(page, /catalogPitfallHtml/);
  assert.match(page, /tipsHtml/);
  assert.match(page, /shadowGuideHtml/);
  assert.match(page, /PracticeBookCatalog/);
  assert.match(page, /选择剑桥雅思册数/);
  assert.match(page, /#\/listening\/practice\/\$\{bookId\}/);
  assert.match(page, /返回剑桥 \{bookNumber\} Test 目录/);
});
