"use client";

import { useMemo, useState } from "react";
import { coreWords, summaryWords } from "./vocabulary";

type Mode = "core" | "summary";
type CoreStage = "question" | "meaning" | "brief" | "detail" | "done";

const labels = { core: "考点词训练", summary: "488 汇总词" } as const;

function Speaker({ text }: { text: string }) {
  const speak = () => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 0.78;
    window.speechSynthesis.speak(utterance);
  };
  return <button className="speaker" onClick={speak} aria-label={`朗读 ${text}`}>🔊</button>;
}

function ChoiceButtons({ onKnow, onUnknown }: { onKnow: () => void; onUnknown: () => void }) {
  return (
    <div className="choice-row">
      <button className="btn secondary" onClick={onUnknown}><span>×</span> 不认识</button>
      <button className="btn primary" onClick={onKnow}><span>✓</span> 认识</button>
    </div>
  );
}

function Progress({ current, total, color = "#ed765e" }: { current: number; total: number; color?: string }) {
  const pct = Math.min(100, Math.round((current / total) * 100));
  return (
    <div className="progress-block">
      <div className="progress-meta"><span>今日进度</span><strong>{current} / {total}</strong></div>
      <div className="track"><i style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

function CoreTrainer({ onSwitch }: { onSwitch: () => void }) {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<CoreStage>("question");
  const [synIndex, setSynIndex] = useState(0);
  const [showSynMeaning, setShowSynMeaning] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const word = coreWords[index];
  const synonym = word?.synonyms[synIndex];

  const markWrong = (key: string) => setWrong((items) => items.includes(key) ? items : [...items, key]);
  const openBrief = () => setStage("brief");
  const nextWord = () => {
    if (index + 1 >= coreWords.length) return setStage("done");
    setIndex((value) => value + 1);
    setSynIndex(0);
    setShowSynMeaning(false);
    setStage("question");
  };
  const answerSynonym = (known: boolean) => {
    if (!known && !showSynMeaning) {
      markWrong(`${word.word}:${synonym.word}`);
      setShowSynMeaning(true);
      return;
    }
    if (synIndex + 1 < word.synonyms.length) {
      setSynIndex((value) => value + 1);
      setShowSynMeaning(false);
    } else nextWord();
  };

  if (stage === "done") return (
    <ResultCard title="第一部分完成" total={coreWords.length} wrong={wrong.length} onReset={() => { setIndex(0); setStage("question"); setWrong([]); }} onNext={onSwitch} />
  );

  return (
    <>
      <Progress current={index + (stage === "question" ? 0 : 1)} total={coreWords.length} />
      <section className="study-card">
        <div className="eyebrow"><span>CORE WORD</span><b>#{String(index + 1).padStart(3, "0")}</b></div>

        {stage !== "detail" && <div className="word-wrap"><h1>{word.word}</h1><Speaker text={word.word} /></div>}

        {stage === "question" && (
          <>
            <p className="prompt">你认识这个考点词吗？先在脑海里想一想它的意思。</p>
            <ChoiceButtons onKnow={openBrief} onUnknown={() => { markWrong(word.word); setStage("meaning"); }} />
          </>
        )}

        {stage === "meaning" && (
          <>
            <div className="meaning-panel"><span>{word.ipa}</span><strong>{word.meaning}</strong></div>
            <button className="btn primary wide" onClick={openBrief}>继续查看命题词 <span>→</span></button>
          </>
        )}

        {stage === "brief" && (
          <>
            <div className="brief-panel">
              <div className="brief-icon">{word.synonyms.length}</div>
              <div><strong>真题中有 {word.synonyms.length} 个常见命题方式词</strong><p>它们会在题干中替换 “{word.word}”</p></div>
            </div>
            <button className="btn primary wide" onClick={() => setStage("detail")}>查看详情 <span>→</span></button>
          </>
        )}

        {stage === "detail" && synonym && (
          <>
            <div className="detail-head"><span>命题方式词</span><b>{synIndex + 1} / {word.synonyms.length}</b></div>
            <div className="word-wrap synonym"><h1>{synonym.word}</h1><Speaker text={synonym.word} /></div>
            <p className="prompt">它和 <b>{word.word}</b> 在真题中形成同义替换</p>
            {showSynMeaning && <div className="meaning-panel compact"><strong>{synonym.meaning}</strong></div>}
            <ChoiceButtons onKnow={() => answerSynonym(true)} onUnknown={() => answerSynonym(false)} />
            {showSynMeaning && <button className="text-next" onClick={() => answerSynonym(false)}>记住了，下一个 <span>→</span></button>}
          </>
        )}
      </section>
      <Stats wrong={wrong.length} learned={index} />
    </>
  );
}

function SummaryTrainer({ onSwitch }: { onSwitch: () => void }) {
  const [index, setIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const word = summaryWords[index];
  const done = index >= summaryWords.length;
  const next = () => { setIndex((value) => value + 1); setShowMeaning(false); };

  if (done) return <ResultCard title="488 词汇总完成" total={summaryWords.length} wrong={wrong.length} onReset={() => { setIndex(0); setWrong([]); }} onNext={onSwitch} />;

  return (
    <>
      <Progress current={index} total={summaryWords.length} color="#2aa89b" />
      <section className="study-card summary-card">
        <div className="eyebrow teal"><span>QUICK REVIEW</span><b>#{String(index + 1).padStart(3, "0")}</b></div>
        <div className="word-wrap"><h1>{word.word}</h1><Speaker text={word.word} /></div>
        <p className="prompt">认识就直接进入下一个；不认识则展开词义。</p>
        {showMeaning && <div className="meaning-panel compact"><span>{word.ipa}</span><strong>{word.meaning}</strong></div>}
        {!showMeaning ? (
          <ChoiceButtons onKnow={next} onUnknown={() => { setWrong((items) => items.includes(word.word) ? items : [...items, word.word]); setShowMeaning(true); }} />
        ) : <button className="btn primary wide teal-button" onClick={next}>记住了，下一个 <span>→</span></button>}
      </section>
      <Stats wrong={wrong.length} learned={index} />
    </>
  );
}

function Stats({ wrong, learned }: { wrong: number; learned: number }) {
  return (
    <div className="stats-row">
      <div><span>已完成</span><strong>{learned}</strong></div>
      <div><span>本次不认识</span><strong className="coral">{wrong}</strong></div>
      <div><span>正确率</span><strong>{learned ? Math.max(0, Math.round((1 - wrong / learned) * 100)) : 100}%</strong></div>
    </div>
  );
}

function ResultCard({ title, total, wrong, onReset, onNext }: { title: string; total: number; wrong: number; onReset: () => void; onNext: () => void }) {
  return (
    <section className="study-card result-card">
      <div className="result-mark">✓</div><h1>{title}</h1>
      <p>本次完成 <b>{total}</b> 个词，不认识 <b className="coral">{wrong}</b> 个。</p>
      <div className="choice-row"><button className="btn secondary" onClick={onReset}>重新开始</button><button className="btn primary" onClick={onNext}>切换词库</button></div>
    </section>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("core");
  const date = useMemo(() => new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date()), []);
  return (
    <main>
      <header>
        <a className="brand" href="#top" aria-label="雅思考点词首页"><span className="brand-mark">W</span><span>雅思考点词</span></a>
        <div className="date">{date}</div>
      </header>
      <div className="page-shell" id="top">
        <aside>
          <p className="aside-kicker">IELTS READING</p>
          <h2>把同义替换<br />练成条件反射</h2>
          <p className="aside-copy">先认考点词，再逐个击破真题命题方式词。两套词库，按你的节奏完成。</p>
          <nav>{(["core", "summary"] as Mode[]).map((item) => <button key={item} className={mode === item ? "active" : ""} onClick={() => setMode(item)}><span>{item === "core" ? "01" : "02"}</span>{labels[item]}<i>→</i></button>)}</nav>
          <div className="tip"><b>学习提示</b><p>请诚实选择。每一次“不认识”都会计入本次错词统计。</p></div>
        </aside>
        <div className="trainer">
          <div className="mobile-tabs">{(["core", "summary"] as Mode[]).map((item) => <button key={item} className={mode === item ? "active" : ""} onClick={() => setMode(item)}>{labels[item]}</button>)}</div>
          {mode === "core" ? <CoreTrainer onSwitch={() => setMode("summary")} /> : <SummaryTrainer onSwitch={() => setMode("core")} />}
        </div>
      </div>
      <footer><span>剑桥雅思阅读考点词真经 · 第 10 版</span><span>数据整理自学习资料，仅供个人背诵</span></footer>
    </main>
  );
}
