import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { coreWords, summaryWords } from "./vocabulary";
import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import ReadingHome from "./components/ReadingHome";
import ReadingDetail from "./components/ReadingDetail";
import ReservedModal from "./components/ReservedModal";

const GrammarPage = lazy(() => import("./components/GrammarPage"));
const WritingPage = lazy(() => import("./components/WritingPage"));
const SpeakingPage = lazy(() => import("./components/SpeakingPage"));
const ListeningPage = lazy(() => import("./components/ListeningPage"));

type Mode = "core" | "summary";
type CoreStage = "question" | "meaning" | "brief" | "detail" | "done";
type WrongCard = {
  id: string;
  word: string;
  ipa?: string;
  meaning: string;
  relation?: string;
  substitution?: string;
};

const labels = { core: "考点词训练", summary: "488 汇总词" } as const;

function speakWord(text: string) {
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
  window.speechSynthesis.cancel();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = 0.78;
  window.speechSynthesis.speak(utterance);
}

function useAutoSpeak(text?: string) {
  useEffect(() => {
    if (!text) return;
    const timer = window.setTimeout(() => speakWord(text), 120);
    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis?.cancel();
    };
  }, [text]);
}

function Speaker({ text }: { text: string }) {
  return <button className="speaker" onClick={() => speakWord(text)} aria-label={`朗读 ${text}`}>🔊</button>;
}

function ChoiceButtons({ onKnow, onUnknown }: { onKnow: () => void; onUnknown: () => void }) {
  return (
    <div className="choice-row">
      <button className="btn secondary" onClick={onUnknown}><span>×</span> 不认识</button>
      <button className="btn primary" onClick={onKnow}><span>✓</span> 认识</button>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDurationText(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} 秒`;
  return `${mins} 分 ${secs} 秒`;
}

function Progress({
  current,
  total,
  color = "#ed765e",
  elapsedSeconds,
}: {
  current: number;
  total: number;
  color?: string;
  elapsedSeconds?: number;
}) {
  const pct = Math.min(100, Math.round((current / total) * 100));
  return (
    <div className="progress-block">
      <div className="progress-meta">
        <span>今日进度</span>
        {elapsedSeconds !== undefined && (
          <span className="vocab-timer-pill" title="背诵计时">
            <span className="timer-dot" />
            ⏱ {formatDuration(elapsedSeconds)}
          </span>
        )}
        <strong>{current} / {total}</strong>
      </div>
      <div className="track"><i style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

function WrongReview({ title, items, onClose, color = "#ed765e" }: { title: string; items: WrongCard[]; onClose: () => void; color?: string }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const item = items[index];
  useAutoSpeak(item?.word);

  const restart = () => {
    setIndex(0);
    setRevealed(false);
  };
  const next = () => {
    setIndex((value) => value + 1);
    setRevealed(false);
  };

  if (index >= items.length) return (
    <section className="study-card result-card">
      <div className="result-mark">✓</div>
      <h1>错词背诵完成</h1>
      <p>本次复习了 <b className="coral">{items.length}</b> 个不认识的词。</p>
      <div className="choice-row">
        <button className="btn secondary" onClick={restart}>再背一遍</button>
        <button className="btn primary" onClick={onClose}>返回原训练</button>
      </div>
    </section>
  );

  return (
    <>
      <Progress current={index} total={items.length} color={color} />
      <section className="study-card wrong-review-card">
        <div className="detail-head"><span>{title} · 错词背诵</span><b>{index + 1} / {items.length}</b></div>
        <div className="word-wrap"><h1>{item.word}</h1><Speaker text={item.word} /></div>
        {!revealed ? (
          <>
            <p className="prompt">先回忆这个词的意思，再查看答案。</p>
            <button className="btn primary wide" onClick={() => setRevealed(true)}>查看答案 <span>→</span></button>
          </>
        ) : (
          <>
            {item.relation && <p className="prompt review-relation">{item.relation}</p>}
            <div className="meaning-panel compact">
              {item.ipa && <span>{item.ipa}</span>}
              <strong>{item.meaning}</strong>
            </div>
            {item.substitution && <div className="review-substitution"><strong>{item.substitution}</strong></div>}
            <button className="btn primary wide" onClick={next}>{index + 1 === items.length ? "完成错词背诵" : "记住了，下一个"} <span>→</span></button>
          </>
        )}
        <button className="review-exit" onClick={onClose}>退出错词背诵</button>
      </section>
    </>
  );
}

function getCoreWrongCards(keys: string[]): WrongCard[] {
  return keys.flatMap<WrongCard>((key) => {
    const separator = key.indexOf(":");
    if (separator < 0) {
      const word = coreWords.find((item) => item.word === key);
      return word ? [{ id: key, word: word.word, ipa: word.ipa, meaning: word.meaning }] : [];
    }
    const coreWord = coreWords.find((item) => item.word === key.slice(0, separator));
    const synonym = coreWord?.synonyms.find((item) => item.word === key.slice(separator + 1));
    return coreWord && synonym ? [{
      id: key,
      word: synonym.word,
      meaning: synonym.commonMeaning,
      relation: `它和 ${coreWord.word} 在真题中形成同义替换`,
      substitution: synonym.meaning,
    }] : [];
  });
}

function getSummaryWrongCards(keys: string[]): WrongCard[] {
  return keys.flatMap<WrongCard>((key) => {
    const word = summaryWords.find((item) => item.word === key);
    return word ? [{ id: key, word: word.word, ipa: word.ipa, meaning: word.meaning }] : [];
  });
}

function CoreTrainer({
  onSwitch,
  elapsedSeconds,
  onFinish,
  onRestart,
}: {
  onSwitch: () => void;
  elapsedSeconds: number;
  onFinish: () => void;
  onRestart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<CoreStage>("question");
  const [synIndex, setSynIndex] = useState(0);
  const [showSynMeaning, setShowSynMeaning] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const word = coreWords[index];
  const synonym = word?.synonyms[synIndex];
  const displayedWord = stage === "detail" ? synonym?.word : stage === "done" ? undefined : word?.word;
  useAutoSpeak(displayedWord);

  useEffect(() => {
    if (stage === "done") {
      onFinish();
    }
  }, [stage, onFinish]);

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

  if (reviewing) return <WrongReview title="考点词训练" items={getCoreWrongCards(wrong)} onClose={() => setReviewing(false)} />;

  if (stage === "done") return (
    <ResultCard
      title="第一部分完成"
      total={coreWords.length}
      wrong={wrong.length}
      elapsedSeconds={elapsedSeconds}
      onReview={() => setReviewing(true)}
      onReset={() => {
        setIndex(0);
        setStage("question");
        setWrong([]);
        onRestart();
      }}
      onNext={onSwitch}
    />
  );

  return (
    <>
      <Progress current={index + (stage === "question" ? 0 : 1)} total={coreWords.length} elapsedSeconds={elapsedSeconds} />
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
            {showSynMeaning && (
              <div className="synonym-meaning-stack">
                <div className="common-meaning-panel">
                  <span>常用词义</span>
                  <strong>{synonym.commonMeaning}</strong>
                </div>
                <div className="meaning-panel compact"><strong>{synonym.meaning}</strong></div>
              </div>
            )}
            <ChoiceButtons onKnow={() => answerSynonym(true)} onUnknown={() => answerSynonym(false)} />
            {showSynMeaning && <button className="text-next" onClick={() => answerSynonym(false)}>记住了，下一个 <span>→</span></button>}
          </>
        )}
      </section>
      <Stats wrong={wrong.length} learned={index} onReview={() => setReviewing(true)} />
    </>
  );
}

function SummaryTrainer({
  onSwitch,
  elapsedSeconds,
  onFinish,
  onRestart,
}: {
  onSwitch: () => void;
  elapsedSeconds: number;
  onFinish: () => void;
  onRestart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const word = summaryWords[index];
  const done = index >= summaryWords.length;
  useAutoSpeak(word?.word);

  useEffect(() => {
    if (done) {
      onFinish();
    }
  }, [done, onFinish]);

  const next = () => { setIndex((value) => value + 1); setShowMeaning(false); };

  if (reviewing) return <WrongReview title="488 汇总词" items={getSummaryWrongCards(wrong)} onClose={() => setReviewing(false)} color="#2aa89b" />;

  if (done) return (
    <ResultCard
      title="488 词汇总完成"
      total={summaryWords.length}
      wrong={wrong.length}
      elapsedSeconds={elapsedSeconds}
      onReview={() => setReviewing(true)}
      onReset={() => {
        setIndex(0);
        setWrong([]);
        onRestart();
      }}
      onNext={onSwitch}
    />
  );

  return (
    <>
      <Progress current={index} total={summaryWords.length} color="#2aa89b" elapsedSeconds={elapsedSeconds} />
      <section className="study-card summary-card">
        <div className="eyebrow teal"><span>QUICK REVIEW</span><b>#{String(index + 1).padStart(3, "0")}</b></div>
        <div className="word-wrap"><h1>{word.word}</h1><Speaker text={word.word} /></div>
        <p className="prompt">认识就直接进入下一个；不认识则展开词义。</p>
        {showMeaning && <div className="meaning-panel compact"><span>{word.ipa}</span><strong>{word.meaning}</strong></div>}
        {!showMeaning ? (
          <ChoiceButtons onKnow={next} onUnknown={() => { setWrong((items) => items.includes(word.word) ? items : [...items, word.word]); setShowMeaning(true); }} />
        ) : <button className="btn primary wide teal-button" onClick={next}>记住了，下一个 <span>→</span></button>}
      </section>
      <Stats wrong={wrong.length} learned={index} onReview={() => setReviewing(true)} />
    </>
  );
}

function Stats({ wrong, learned, onReview }: { wrong: number; learned: number; onReview: () => void }) {
  return (
    <div className="stats-row">
      <div><span>已完成</span><strong>{learned}</strong></div>
      <button className="wrong-stat" onClick={onReview} disabled={!wrong} aria-label={`背诵本次不认识的 ${wrong} 个词`}><span>本次不认识<small>{wrong ? "点击背错词" : "暂无错词"}</small></span><strong className="coral">{wrong}</strong></button>
      <div><span>正确率</span><strong>{learned ? Math.max(0, Math.round((1 - wrong / learned) * 100)) : 100}%</strong></div>
    </div>
  );
}

function ResultCard({
  title,
  total,
  wrong,
  elapsedSeconds,
  onReset,
  onNext,
  onReview,
}: {
  title: string;
  total: number;
  wrong: number;
  elapsedSeconds?: number;
  onReset: () => void;
  onNext: () => void;
  onReview: () => void;
}) {
  return (
    <section className="study-card result-card">
      <div className="result-mark">✓</div>
      <h1>{title}</h1>
      <p>本次完成 <b>{total}</b> 个词。</p>
      {elapsedSeconds !== undefined && (
        <div className="result-time-chip">
          <span className="result-time-icon">⏱</span>
          <span className="result-time-label">本次背诵总用时</span>
          <strong className="result-time-val">{formatDurationText(elapsedSeconds)}</strong>
        </div>
      )}
      <button className="result-wrong-link" onClick={onReview} disabled={!wrong}>本次不认识 <b>{wrong}</b> 个<span>{wrong ? "点击进入错词背诵 →" : "本次没有错词"}</span></button>
      <div className="choice-row"><button className="btn secondary" onClick={onReset}>重新开始</button><button className="btn primary" onClick={onNext}>切换词库</button></div>
    </section>
  );
}

function VocabularyPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [mode, setMode] = useState<Mode>("core");
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const date = useMemo(() => new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date()), []);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const handleSwitchMode = (newMode: Mode) => {
    setMode(newMode);
    setSeconds(0);
    setIsRunning(true);
  };

  const handleFinish = () => {
    setIsRunning(false);
  };

  const handleRestart = () => {
    setSeconds(0);
    setIsRunning(true);
  };

  return (
    <div className="vocab-page-wrapper">
      <div className="vocab-top-bar">
        <nav className="vocab-breadcrumb">
          <button onClick={() => onNavigate("#/")}>首页</button>
          <span>/</span>
          <span className="current">雅思阅读考点词背诵</span>
        </nav>
        <div className="vocab-top-right">
          <div
            className={`vocab-timer-badge ${isRunning ? "active" : "paused"}`}
            title={isRunning ? "背诵计时进行中" : "已背诵至最后一个单词，计时暂停"}
          >
            <span className="timer-pulse-dot" />
            <span className="timer-icon">⏱</span>
            <span className="timer-label">背诵用时</span>
            <strong className="timer-digits">{formatDuration(seconds)}</strong>
          </div>
          <div className="vocab-date">{date}</div>
        </div>
      </div>

      <div className="page-shell" id="top">
        <aside>
          <p className="aside-kicker">IELTS READING</p>
          <h2>把同义替换<br />练成条件反射</h2>
          <p className="aside-copy">先认考点词，再逐个击破真题命题方式词。两套词库，按你的节奏完成。</p>
          <nav>
            {(["core", "summary"] as Mode[]).map((item) => (
              <button
                key={item}
                className={mode === item ? "active" : ""}
                onClick={() => handleSwitchMode(item)}
              >
                <span>{item === "core" ? "01" : "02"}</span>
                {labels[item]}
                <i>→</i>
              </button>
            ))}
          </nav>
          <div className="tip"><b>学习提示</b><p>请诚实选择。每一次“不认识”都会计入本次错词统计。</p></div>
          <button className="back-portal-btn" onClick={() => onNavigate("#/")}>
            <i>←</i> 返回雅思合集首页
          </button>
        </aside>
        <div className="trainer">
          <div className="mobile-tabs">
            {(["core", "summary"] as Mode[]).map((item) => (
              <button
                key={item}
                className={mode === item ? "active" : ""}
                onClick={() => handleSwitchMode(item)}
              >
                {labels[item]}
              </button>
            ))}
          </div>
          {mode === "core" ? (
            <CoreTrainer
              key="core"
              elapsedSeconds={seconds}
              onSwitch={() => handleSwitchMode("summary")}
              onFinish={handleFinish}
              onRestart={handleRestart}
            />
          ) : (
            <SummaryTrainer
              key="summary"
              elapsedSeconds={seconds}
              onSwitch={() => handleSwitchMode("core")}
              onFinish={handleFinish}
              onRestart={handleRestart}
            />
          )}
        </div>
      </div>
      <footer className="vocab-footer">
        <span>剑桥雅思阅读考点词真经 · 第 10 版</span>
        <span>数据整理自学习资料，仅供个人背诵</span>
      </footer>
    </div>
  );
}

export default function Home() {
  const [currentHash, setCurrentHash] = useState<string>(() => window.location.hash || "#/");
  const [reservedModule, setReservedModule] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || "#/");
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTo = (route: string) => {
    window.location.hash = route;
    setCurrentHash(route);
  };

  // Route Dispatcher
  const renderRoute = () => {
    const hash = currentHash.replace(/^#\/?/, "");

    // 1. Vocabulary
    if (hash === "vocabulary" || hash.startsWith("vocabulary/")) {
      return <VocabularyPage onNavigate={navigateTo} />;
    }

    // 2. Reading Detail: reading/lesson-1, reading/technique-system, etc.
    if (hash.startsWith("reading/")) {
      const lessonId = hash.replace("reading/", "");
      return <ReadingDetail lessonId={lessonId} onNavigate={navigateTo} />;
    }

    // 3. Reading Catalog: reading
    if (hash === "reading") {
      return <ReadingHome onNavigate={navigateTo} />;
    }

    // 4. Grammar course library
    if (hash === "grammar" || hash.startsWith("grammar/")) {
      const moduleId = hash.startsWith("grammar/") ? hash.replace("grammar/", "") : undefined;
      return (
        <Suspense fallback={<div className="route-loading">正在加载完整语法课程…</div>}>
          <GrammarPage initialModuleId={moduleId} onNavigate={navigateTo} />
        </Suspense>
      );
    }

    // 5. Writing course library
    if (hash === "writing" || hash.startsWith("writing/")) {
      const moduleId = hash.startsWith("writing/") ? hash.replace("writing/", "") : undefined;
      return (
        <Suspense fallback={<div className="route-loading">正在加载完整写作课程…</div>}>
          <WritingPage initialModuleId={moduleId} onNavigate={navigateTo} />
        </Suspense>
      );
    }

    // 6. Speaking course library (Markdown only)
    if (hash === "speaking" || hash.startsWith("speaking/")) {
      const moduleId = hash.startsWith("speaking/") ? hash.replace("speaking/", "") : undefined;
      return (
        <Suspense fallback={<div className="route-loading">正在加载完整口语课程…</div>}>
          <SpeakingPage initialModuleId={moduleId} onNavigate={navigateTo} />
        </Suspense>
      );
    }

    // 7. Listening course library and sliced-audio practice
    if (hash === "listening" || hash.startsWith("listening/")) {
      const initialPath = hash.startsWith("listening/") ? hash.replace("listening/", "") : undefined;
      return (
        <Suspense fallback={<div className="route-loading">正在加载听力课程与精听音频…</div>}>
          <ListeningPage initialPath={initialPath} onNavigate={navigateTo} />
        </Suspense>
      );
    }

    // 8. Default: Portal Home
    return (
      <HomePage
        onNavigate={navigateTo}
        onOpenReserved={(mod) => setReservedModule(mod)}
      />
    );
  };

  return (
    <main className="app-root">
      <Navbar
        currentRoute={currentHash}
        onNavigate={navigateTo}
        onOpenReserved={(mod) => setReservedModule(mod)}
      />

      <div className="app-content-body">
        {renderRoute()}
      </div>

      <ReservedModal
        moduleName={reservedModule}
        onClose={() => setReservedModule(null)}
        onNavigate={navigateTo}
      />
    </main>
  );
}
