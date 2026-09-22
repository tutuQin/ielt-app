import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import MarkdownViewer from "./MarkdownViewer";
import {
  listeningCollections,
  listeningDocuments,
  listeningSlices,
  listeningStats,
  listeningTests,
  type ListeningDocument,
  type ListeningSlice,
} from "../data/listeningData";

interface ListeningPageProps {
  initialPath?: string;
  onNavigate: (route: string) => void;
}

type CourseCollection = ListeningDocument["collection"];
type PracticeFilter = "all" | "part1" | "part2" | "part3" | "part4" | "full";
type Recording = { url: string; duration: number };

const COURSE_STORAGE_KEY = "ielts-listening-completed-documents";
const FILTERS: { id: PracticeFilter; label: string }[] = [
  { id: "all", label: "全部切片" },
  { id: "part1", label: "Part 1" },
  { id: "part2", label: "Part 2" },
  { id: "part3", label: "Part 3" },
  { id: "part4", label: "Part 4" },
  { id: "full", label: "完整 Part" },
];
const PLANNED_CAMBRIDGE_BOOKS = Array.from({ length: 14 }, (_, index) => index + 7);

function getBookId(testId: string) {
  return testId.match(/^(c\d+)t\d+$/)?.[1] || "c7";
}

function getBookNumber(bookId: string) {
  return Number(bookId.replace(/^c/, "")) || 7;
}

function readCompleted(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(COURSE_STORAGE_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string" && listeningDocuments.some((item) => item.id === value))
      : [];
  } catch {
    return [];
  }
}

function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function ListeningLanding({ onNavigate }: Pick<ListeningPageProps, "onNavigate">) {
  return (
    <div className="listening-page listening-landing">
      <header className="listening-hero">
        <span>IELTS LISTENING · COURSE & PRACTICE</span>
        <h1>听懂方法，也听见细节</h1>
        <p>课程讲义与真题切片双轨训练：先建立题型方法，再用短切片反复盲听、跟读和复盘。</p>
        <div className="listening-hero-stats">
          <div><strong>{listeningStats.documents}</strong><small>篇课程与复盘讲义</small></div>
          <div><strong>{listeningStats.slices}</strong><small>张真题精听卡</small></div>
          <div><strong>{listeningStats.tests}</strong><small>套剑桥真题</small></div>
        </div>
      </header>

      <section className="listening-path-grid">
        <button className="listening-path-card course" onClick={() => onNavigate("#/listening/courses")}>
          <span className="path-index">01 · 学习课程</span>
          <i>📚</i>
          <h2>听力课程文档</h2>
          <p>按原目录完整收录何琼、王陆课程、学习计划及练习复盘 Markdown 文档，不合并原讲义。</p>
          <div><b>{listeningStats.collections} 个目录</b><b>{listeningStats.documents} 篇文档</b></div>
          <strong>进入课程资料库 →</strong>
        </button>
        <button className="listening-path-card practice" onClick={() => onNavigate("#/listening/practice")}>
          <span className="path-index">02 · 磨耳朵练习</span>
          <i>🎧</i>
          <h2>真题切片精听</h2>
          <p>保留原版播放器、倍速、循环、Part 筛选、双语原文、错因解析与影子跟读录音功能。</p>
          <div><b>{listeningStats.focusSlices} 个考点切片</b><b>{listeningStats.fullSections} 个完整 Part</b></div>
          <strong>开始切片练习 →</strong>
        </button>
      </section>
    </div>
  );
}

function ListeningCourses({ initialId, onNavigate }: { initialId?: string; onNavigate: (route: string) => void }) {
  const initial = listeningDocuments.find((item) => item.id === initialId) || listeningDocuments[0];
  const [selectedId, setSelectedId] = useState(initial.id);
  const [collection, setCollection] = useState<CourseCollection>(initial.collection);
  const [query, setQuery] = useState("");
  const [completed, setCompleted] = useState<string[]>(readCompleted);
  const deferredQuery = useDeferredValue(query);
  const selected = listeningDocuments.find((item) => item.id === selectedId) || listeningDocuments[0];

  useEffect(() => {
    const next = listeningDocuments.find((item) => item.id === initialId);
    if (!next) return;
    setSelectedId(next.id);
    setCollection(next.collection);
  }, [initialId]);

  useEffect(() => window.localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(completed)), [completed]);

  const filtered = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
    const keyword = normalize(deferredQuery);
    return listeningDocuments.filter((item) => item.collection === collection && (!keyword || normalize(`${item.title}\n${item.content}`).includes(keyword)));
  }, [collection, deferredQuery]);

  const currentCollection = listeningDocuments.filter((item) => item.collection === selected.collection);
  const selectedIndex = currentCollection.findIndex((item) => item.id === selected.id);

  const chooseDocument = (document: ListeningDocument) => {
    setSelectedId(document.id);
    setCollection(document.collection);
    window.history.replaceState(null, "", `#/listening/courses/${document.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseCollection = (name: string) => {
    const first = listeningDocuments.find((item) => item.collection === name);
    if (!first) return;
    setQuery("");
    chooseDocument(first);
  };

  return (
    <div className="grammar-page listening-page listening-courses">
      <div className="grammar-topline">
        <nav className="grammar-breadcrumb"><button onClick={() => onNavigate("#/listening")}>听力首页</button><span>/</span><strong>课程文档</strong></nav>
        <div className="grammar-progress-summary"><span>已完成</span><strong>{completed.length}/{listeningDocuments.length}</strong></div>
      </div>
      <header className="grammar-hero listening-course-hero">
        <div className="grammar-hero-copy"><span className="grammar-overline">LISTENING COURSE LIBRARY</span><h1>完整课程讲义<br /><em>按原目录研读</em></h1><p>34 篇 Markdown 与 13 张讲义图片均已本地化，原文档不合并、不删减。</p></div>
        <div className="grammar-hero-stats"><div><strong>{listeningStats.collections}</strong><span>个目录</span></div><div><strong>{listeningStats.documents}</strong><span>篇文档</span></div><div><strong>{listeningStats.images}</strong><span>张图片</span></div></div>
      </header>

      <section className="listening-collection-tabs" aria-label="选择听力课程目录">
        {listeningCollections.map((item, index) => <button key={item.id} className={collection === item.name ? "active" : ""} onClick={() => chooseCollection(item.name)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong><b>{item.documents} 篇</b></button>)}
      </section>

      <div className="grammar-layout">
        <aside className="grammar-course-nav listening-course-nav">
          <div className="grammar-search-wrap"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索标题或讲义正文" aria-label="搜索听力课程" />{query && <button onClick={() => setQuery("")} aria-label="清空搜索">×</button>}</div>
          <div className="grammar-course-list">
            {filtered.map((document) => <button key={document.id} className={`${selected.id === document.id ? "active" : ""} ${completed.includes(document.id) ? "completed" : ""}`} onClick={() => chooseDocument(document)}><span className="course-number listening-file-kind">MD</span><span className="course-name"><strong>{document.title}</strong><small>{document.originalName}</small></span><i>{completed.includes(document.id) ? "✓" : "›"}</i></button>)}
            {!filtered.length && <div className="grammar-no-result">没有找到相关听力讲义</div>}
          </div>
        </aside>
        <main className="grammar-reader">
          <div className="grammar-lesson-head listening-lesson-head"><div><span>{selected.collection} · DOCUMENT {String(selected.collectionNumber).padStart(2, "0")}</span><h2>{selected.title}</h2><p>原始文档：{selected.originalName}</p></div><button className={completed.includes(selected.id) ? "is-complete" : ""} onClick={() => setCompleted((items) => items.includes(selected.id) ? items.filter((id) => id !== selected.id) : [...items, selected.id])}>{completed.includes(selected.id) ? "✓ 已完成本文" : "标记本文完成"}</button></div>
          <section className="grammar-resource-content listening-document"><div className="resource-toolbar"><div><strong>{selected.title}</strong><span>{selected.collection} · 完整 Markdown 讲义</span></div><a href={selected.href} target="_blank" rel="noreferrer">查看原始文件 ↗</a></div><div className="grammar-markdown"><MarkdownViewer content={selected.content} /></div></section>
          <div className="grammar-next-row"><button onClick={() => onNavigate("#/listening/practice")}>转到真题切片练习 🎧</button>{selectedIndex + 1 < currentCollection.length && <button onClick={() => chooseDocument(currentCollection[selectedIndex + 1])}>下一篇：{currentCollection[selectedIndex + 1].title} →</button>}</div>
        </main>
      </div>
    </div>
  );
}

function PracticeBookCatalog({ onNavigate }: Pick<ListeningPageProps, "onNavigate">) {
  return (
    <div className="listening-page listening-practice-catalog listening-book-catalog">
      <div className="listening-subnav"><button onClick={() => onNavigate("#/listening")}>← 听力首页</button><strong>真题切片精听</strong><button onClick={() => onNavigate("#/listening/courses")}>课程讲义 →</button></div>
      <header><span>CAMBRIDGE IELTS LISTENING LIBRARY</span><h1>选择剑桥雅思册数</h1><p>先选择真题册，再进入对应的 Test 1–4 切片点播台；后续新增音频与切片后会自动归入相应册数。</p></header>
      <section className="listening-book-grid" aria-label="剑桥雅思听力册数目录">
        {PLANNED_CAMBRIDGE_BOOKS.map((bookNumber) => {
          const bookId = `c${bookNumber}`;
          const tests = listeningTests.filter((test) => getBookId(test.id) === bookId);
          const slices = tests.reduce((total, test) => total + test.focusSlices + test.fullSections, 0);
          const available = tests.length > 0;
          return (
            <article key={bookId} className={`listening-book-card ${available ? "available" : "pending"}`}>
              <div><span>CAMBRIDGE</span><strong>{bookNumber}</strong></div>
              <section><small>{available ? "已收录" : "待添加"}</small><h2>剑桥雅思 {bookNumber}</h2><p>{available ? `${tests.length} 套 Test · ${slices} 张精听卡` : "音频与切片资料准备中"}</p></section>
              <button disabled={!available} onClick={() => onNavigate(`#/listening/practice/${bookId}`)}>{available ? "进入 Test 目录 →" : "敬请期待"}</button>
            </article>
          );
        })}
      </section>
      <p className="listening-catalog-footer">按剑桥册数持续扩充 · 已上线内容可直接进入 Test 目录训练</p>
    </div>
  );
}

function PracticeCatalog({ bookId, onNavigate }: { bookId: string; onNavigate: (route: string) => void }) {
  const bookNumber = getBookNumber(bookId);
  const bookTests = listeningTests.filter((test) => getBookId(test.id) === bookId);
  const courseRoute = (title: string) => {
    const document = listeningDocuments.find((item) => item.title === title);
    return document ? `#/listening/courses/${document.id}` : "#/listening/courses";
  };
  return (
    <div className="listening-page listening-practice-catalog">
      <div className="listening-subnav"><button onClick={() => onNavigate("#/listening/practice")}>← 剑桥册数目录</button><strong>剑桥雅思 {bookNumber} · Test 目录</strong><button onClick={() => onNavigate("#/listening/courses")}>课程讲义 →</button></div>
      <header><span>雅思听力靶向精炼平台 · IELTS LISTENING MASTERY</span><h1>剑桥雅思 {bookNumber} 切片点播台</h1><p>遵循「答案句及前后两句极致切片（30s~50s）」标准 · 结合影子跟读录音与官方原文精准对应</p></header>
      <div className="listening-method-title"><strong>🔥 听力 4 步靶向精听法（告别无效刷题 · 打通发音与认知）</strong><button onClick={() => onNavigate(courseRoute("听力精听方法论：真题切片磨耳朵与Part双轨提分指南"))}>📘 查看精听方法论指南 →</button></div>
      <section className="listening-method-grid">
        {[
          ["01", "先读看懂原文", "展开中英原文，画出主谓宾与同义改写词（如 majority of = most）。先打通文本理解。"],
          ["02", "大声出声朗读", "大声朗读答案句 3 遍，感受语调、弱读与连读，构建发音肌肉记忆。读不顺一定听不顺。"],
          ["03", "闭眼折叠盲听", "收起原文折叠框，单曲循环 2~3 遍，仅凭耳朵验证能否在听到信号词的瞬间本能反应出答案。"],
          ["04", "录音跟读比对", "点击「🎙️ 录音跟读」录制自己的发音，回放试听对比官方原声，揪出卡壳吞音点完成闭环！"],
        ].map(([index,title,desc]) => <div key={index}><span>STEP {index}</span><strong>{title}</strong><p>{desc}</p></div>)}
      </section>
      <section className="listening-test-grid">
        {bookTests.map((test) => <article key={test.id} className={`listening-test-card ${test.id}`}>
          <div className="legacy-test-badges" dangerouslySetInnerHTML={{ __html: test.catalogBadgesHtml }} />
          <h2>{test.title}</h2><p>{test.subtitle}</p>
          <div className="legacy-feature-chips" dangerouslySetInnerHTML={{ __html: test.catalogFeaturesHtml }} />
          <aside className="legacy-pitfall-summary" dangerouslySetInnerHTML={{ __html: test.catalogPitfallHtml }} />
          <footer><span>{test.focusSlices} 个考点切片 + {test.fullSections} 个完整 Part</span><nav><button onClick={() => onNavigate(`#/listening/practice/${test.id}`)}>🎧 进入 {test.title.replace(`剑桥雅思 ${bookNumber} · `, "")} 点播台 →</button><button onClick={() => onNavigate(courseRoute(`剑桥${bookNumber}_Test${test.id.split("t")[1]}_听力全40题七坑与3+2复盘汇总表`))}>📊 查看 40 题复盘表</button></nav></footer>
        </article>)}
        <article className="listening-test-card listening-strategy-card">
          <div className="test-status"><span>📖 核心战略文件</span></div>
          <h2>听力方法论与训练计划</h2>
          <p>双轨并行提分路线：Part 1&2 基础保分 + Part 3&4 专项攻坚</p>
          <aside className="legacy-pitfall-summary">包含《两套题综合缺陷诊断与训练计划》与《数字卡号专项练习表》，用于靶向攻克数字、人名、日期与单复数硬伤。</aside>
          <footer className="strategy-links"><button onClick={() => onNavigate(courseRoute("两套题综合缺陷诊断与训练计划"))}>📑 查看综合缺陷诊断</button><button onClick={() => onNavigate(courseRoute("数字卡号练习"))}>🔢 数字卡号专项练习</button></footer>
        </article>
      </section>
      <p className="listening-catalog-footer">剑桥雅思 {bookNumber} 听力精听切片系统 · 坚持影子跟读与错题靶向训练 · 雅思听力稳步提分 7.0+</p>
    </div>
  );
}

function PracticePlayer({ testId, onNavigate }: { testId: string; onNavigate: (route: string) => void }) {
  const test = listeningTests.find((item) => item.id === testId) || listeningTests[0];
  const bookId = getBookId(test.id);
  const bookNumber = getBookNumber(bookId);
  const testSlices = listeningSlices.filter((item) => item.testId === test.id);
  const [filter, setFilter] = useState<PracticeFilter>("all");
  const [currentId, setCurrentId] = useState("");
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [recordings, setRecordings] = useState<Record<string, Recording>>({});
  const [recordingId, setRecordingId] = useState("");
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordingIdRef = useRef("");
  const recordSecondsRef = useRef(0);
  const current = testSlices.find((item) => item.id === currentId);
  const visible = filter === "all" ? testSlices : testSlices.filter((item) => item.category === filter);

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (mediaRecorderRef.current?.state !== "inactive") mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    userAudioRef.current?.pause();
    Object.values(recordings).forEach((item) => URL.revokeObjectURL(item.url));
  }, []); // Recordings are intentionally session-only.

  const playOfficial = (slice: ListeningSlice) => {
    userAudioRef.current?.pause();
    setCurrentId(slice.id);
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = slice.audioSrc;
    audio.playbackRate = speed;
    audio.loop = loop;
    void audio.play().catch(() => undefined);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setRecordingId("");
  };

  const startRecording = async (slice: ListeningSlice) => {
    setRecordError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setRecordError("当前浏览器不支持录音，请使用最新版 Chrome、Edge 或 Safari。");
      return;
    }
    if (recordingId) stopRecording();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      recordSecondsRef.current = 0;
      setRecordSeconds(0);
      recordingIdRef.current = slice.id;
      setRecordingId(slice.id);
      const preferred = ["audio/webm", "audio/mp4", "audio/aac"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, preferred ? { mimeType: preferred } : undefined);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const id = recordingIdRef.current;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordings((items) => {
          if (items[id]) URL.revokeObjectURL(items[id].url);
          return { ...items, [id]: { url, duration: recordSecondsRef.current } };
        });
        stream.getTracks().forEach((track) => track.stop());
        recordingIdRef.current = "";
      };
      recorder.start(200);
      timerRef.current = window.setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
      }, 1000);
    } catch {
      setRecordingId("");
      setRecordError("无法启动录音，请在浏览器地址栏允许本站使用麦克风。");
    }
  };

  const playRecording = (id: string) => {
    const item = recordings[id];
    if (!item) return;
    audioRef.current?.pause();
    userAudioRef.current?.pause();
    const audio = new Audio(item.url);
    userAudioRef.current = audio;
    void audio.play().catch(() => undefined);
  };

  const deleteRecording = (id: string) => setRecordings((items) => {
    if (!items[id]) return items;
    URL.revokeObjectURL(items[id].url);
    const next = { ...items };
    delete next[id];
    return next;
  });

  return (
    <div className="listening-page listening-player-page">
      <div className="listening-subnav"><button onClick={() => onNavigate(`#/listening/practice/${bookId}`)}>📂 返回剑桥 {bookNumber} Test 目录</button><strong>{test.title} 精听点播台</strong><nav>{listeningTests.filter((item) => getBookId(item.id) === bookId && item.id !== test.id).map((item) => <button key={item.id} onClick={() => onNavigate(`#/listening/practice/${item.id}`)}>前往 {item.title.replace(`剑桥雅思 ${bookNumber} · `, "")} →</button>)}</nav></div>
      <header className="player-page-head"><h1>{test.pageTitle}</h1><p>{test.pageSubtitle}</p></header>
      <section className="listening-sticky-player">
        <div><span>NOW PLAYING</span><strong>{current ? current.audioTitle : "请从下方选择一个切片"}</strong></div>
        <audio ref={audioRef} controls preload="auto" />
        <div className="listening-player-controls"><span>播放速度：</span>{[0.8, 1, 1.2].map((value) => <button key={value} className={speed === value ? "active" : ""} onClick={() => { setSpeed(value); if (audioRef.current) audioRef.current.playbackRate = value; }}>{value.toFixed(1)}× {value < 1 ? "慢速" : value > 1 ? "提速" : "原速"}</button>)}<button className={loop ? "active" : ""} onClick={() => { setLoop((value) => !value); if (audioRef.current) audioRef.current.loop = !loop; }}>🔁 单曲循环：{loop ? "开" : "关"}</button>{!test.legendHtml && <p>高亮图例：<span className="signal-highlight">■ 定位/逻辑词</span> | <span className="ans-highlight">■ 官方答案词</span> | <span className="trap-highlight">■ 干扰陷阱</span></p>}</div>
      </section>
      {test.legendHtml && <section className="legacy-color-legend" dangerouslySetInnerHTML={{ __html: test.legendHtml }} />}
      {test.tipsHtml && <section className="legacy-tips-panel" dangerouslySetInnerHTML={{ __html: test.tipsHtml }} />}
      {test.shadowGuideHtml && <section className="legacy-shadow-guide" dangerouslySetInnerHTML={{ __html: test.shadowGuideHtml }} />}
      <nav className="listening-filter-tabs">{FILTERS.map((item, index) => <button key={item.id} className={filter === item.id ? "active" : ""} onClick={() => setFilter(item.id)}>{test.filterLabels[index] || item.label}</button>)}</nav>
      {recordError && <div className="listening-record-error">{recordError}</div>}
      <section className="listening-slice-list">
        {visible.map((slice) => {
          const recording = recordings[slice.id];
          const isRecording = recordingId === slice.id;
          return <article key={slice.id} className={`listening-slice-card ${currentId === slice.id ? "playing" : ""}`}>
            <div className="slice-card-head"><div><span className={`slice-tag ${slice.category}`}>{slice.tag}</span><h2>{slice.title}</h2></div><div className="slice-actions"><button className="play-official" onClick={() => playOfficial(slice)}>▶ 播放切片</button><button className={isRecording ? "recording" : ""} onClick={() => isRecording ? stopRecording() : void startRecording(slice)}>{isRecording ? "⏹ 完成录音" : "🎙️ 录音跟读"}</button></div></div>
            {(isRecording || recording) && <div className="listening-record-panel"><div><i className={isRecording ? "pulse" : ""} /><strong>{isRecording ? "🔴 正在录音... 请跟读" : "✅ 跟读已录制完成"}</strong><span>{formatTime(isRecording ? recordSeconds : recording?.duration || 0)}</span></div>{recording && !isRecording && <nav><button onClick={() => playRecording(slice.id)}>▶ 试听跟读</button><button onClick={() => playOfficial(slice)}>👂 对比原声</button><button onClick={() => void startRecording(slice)}>🔄 重新跟读</button><button onClick={() => deleteRecording(slice.id)}>🗑️ 清除</button></nav>}</div>}
            {slice.transcriptHtml && <div className="slice-transcript" dangerouslySetInnerHTML={{ __html: slice.transcriptHtml }} />}
            {slice.analysisHtml && <div className="slice-analysis" dangerouslySetInnerHTML={{ __html: slice.analysisHtml }} />}
            <details className="slice-bilingual"><summary dangerouslySetInnerHTML={{ __html: slice.bilingualSummaryHtml }} /><div dangerouslySetInnerHTML={{ __html: slice.bilingualHtml }} /></details>
          </article>;
        })}
      </section>
    </div>
  );
}

export default function ListeningPage({ initialPath = "", onNavigate }: ListeningPageProps) {
  const normalized = initialPath.replace(/^\/+|\/+$/g, "");
  if (!normalized) return <ListeningLanding onNavigate={onNavigate} />;
  if (normalized === "courses" || normalized.startsWith("courses/")) return <ListeningCourses initialId={normalized.split("/")[1]} onNavigate={onNavigate} />;
  if (normalized === "practice") return <PracticeBookCatalog onNavigate={onNavigate} />;
  if (normalized.startsWith("practice/")) {
    const practiceId = normalized.split("/")[1];
    if (listeningTests.some((test) => test.id === practiceId)) return <PracticePlayer testId={practiceId} onNavigate={onNavigate} />;
    if (/^c\d+$/.test(practiceId) && listeningTests.some((test) => getBookId(test.id) === practiceId)) return <PracticeCatalog bookId={practiceId} onNavigate={onNavigate} />;
    return <PracticeBookCatalog onNavigate={onNavigate} />;
  }
  return <ListeningLanding onNavigate={onNavigate} />;
}
