import { useDeferredValue, useEffect, useMemo, useState } from "react";
import MarkdownViewer from "./MarkdownViewer";
import { speakingCollections, speakingModules, speakingStats, type SpeakingModule } from "../data/speakingData";

const STORAGE_KEY = "ielts-speaking-completed-documents";
type CollectionName = SpeakingModule["collection"];

interface SpeakingPageProps {
  initialModuleId?: string;
  onNavigate: (route: string) => void;
}

function readCompleted(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string" && speakingModules.some((module) => module.id === item))
      : [];
  } catch {
    return [];
  }
}

export default function SpeakingPage({ initialModuleId, onNavigate }: SpeakingPageProps) {
  const initialModule = speakingModules.find((item) => item.id === initialModuleId) || speakingModules[0];
  const [selectedId, setSelectedId] = useState(initialModule.id);
  const [collection, setCollection] = useState<CollectionName>(initialModule.collection);
  const [query, setQuery] = useState("");
  const [completed, setCompleted] = useState<string[]>(readCompleted);
  const deferredQuery = useDeferredValue(query);
  const selected = speakingModules.find((item) => item.id === selectedId) || speakingModules[0];
  const collectionModules = speakingModules.filter((item) => item.collection === selected.collection);
  const selectedIndex = collectionModules.findIndex((item) => item.id === selected.id);

  useEffect(() => {
    const next = speakingModules.find((item) => item.id === initialModuleId);
    if (!next) return;
    setSelectedId(next.id);
    setCollection(next.collection);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [initialModuleId]);

  useEffect(() => window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed)), [completed]);

  const filteredModules = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "");
    const keyword = normalize(deferredQuery.trim());
    return speakingModules.filter((module) => module.collection === collection && (!keyword || normalize(`${module.title}\n${module.content}`).includes(keyword)));
  }, [collection, deferredQuery]);

  const chooseModule = (moduleId: string) => {
    const module = speakingModules.find((item) => item.id === moduleId);
    if (!module) return;
    setSelectedId(module.id);
    setCollection(module.collection);
    window.history.replaceState(null, "", `#/speaking/${module.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseCollection = (name: CollectionName) => {
    const first = speakingModules.find((item) => item.collection === name);
    if (!first) return;
    setQuery("");
    chooseModule(first.id);
  };

  const toggleComplete = () => setCompleted((items) => items.includes(selected.id) ? items.filter((item) => item !== selected.id) : [...items, selected.id]);
  const completedPercent = Math.round((completed.length / speakingModules.length) * 100);
  const compactWordCount = `${(speakingStats.wordCount / 10000).toFixed(1)}万`;

  return (
    <div className="grammar-page speaking-page">
      <div className="grammar-topline">
        <nav className="grammar-breadcrumb"><button onClick={() => onNavigate("#/")}>首页</button><span>/</span><strong>雅思口语课程</strong></nav>
        <div className="grammar-progress-summary"><span>学习进度</span><strong>{completed.length}/{speakingModules.length}</strong></div>
      </div>

      <header className="grammar-hero speaking-hero">
        <div className="grammar-hero-copy">
          <span className="grammar-overline">IELTS SPEAKING · MARKDOWN COURSE</span>
          <h1>从流利表达走向考场实战<br /><em>系统提升雅思口语</em></h1>
          <p>完整收录 Keith 与新东方 Markdown 口语课程；严格按原文档建立目录，PDF 已按要求全部忽略。</p>
        </div>
        <div className="grammar-hero-stats">
          <div><strong>{speakingStats.collections}</strong><span>套口语课程</span></div>
          <div><strong>{speakingStats.documents}</strong><span>篇 Markdown</span></div>
          <div><strong>{compactWordCount}</strong><span>课程正文</span></div>
        </div>
      </header>

      <div className="grammar-progress-track speaking-progress-track"><i style={{ width: `${completedPercent}%` }} /></div>

      <section className="speaking-collection-tabs" aria-label="选择口语课程体系">
        {speakingCollections.map((item, index) => (
          <button key={item.id} className={collection === item.name ? "active" : ""} onClick={() => chooseCollection(item.name)}>
            <span className="collection-index">0{index + 1}</span>
            <span><strong>{item.name}</strong><small>{item.subtitle}</small></span>
            <b>{item.documents} 篇</b>
          </button>
        ))}
      </section>

      <div className="grammar-layout">
        <aside className="grammar-course-nav speaking-course-nav">
          <div className="grammar-search-wrap">
            <span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索话题、短语或口语表达" aria-label="搜索口语课程" />
            {query && <button onClick={() => setQuery("")} aria-label="清空搜索">×</button>}
          </div>
          <div className="speaking-current-collection"><span>当前目录</span><strong>{collection}</strong></div>
          <div className="grammar-course-list">
            {filteredModules.map((module) => (
              <button key={module.id} className={`${selected.id === module.id ? "active" : ""} ${completed.includes(module.id) ? "completed" : ""}`} onClick={() => chooseModule(module.id)}>
                <span className="course-number speaking-file-kind">MD</span>
                <span className="course-name"><strong>{module.title}</strong><small>Markdown 讲义</small></span>
                <i>{completed.includes(module.id) ? "✓" : "›"}</i>
              </button>
            ))}
            {!filteredModules.length && <div className="grammar-no-result">没有找到相关口语内容</div>}
          </div>
        </aside>

        <main className="grammar-reader">
          <div className="grammar-lesson-head speaking-lesson-head">
            <div><span>{selected.collection.toUpperCase()} · DOCUMENT {String(selected.collectionNumber).padStart(2, "0")}</span><h2>{selected.title}</h2><p>原始文档：{selected.originalName}</p></div>
            <button className={completed.includes(selected.id) ? "is-complete" : ""} onClick={toggleComplete}>{completed.includes(selected.id) ? "✓ 已完成本文" : "标记本文完成"}</button>
          </div>

          <section className="grammar-resource-content speaking-document">
            <div className="resource-toolbar">
              <div><strong>{selected.title}</strong><span>{selected.collection} · 完整 Markdown 讲义</span></div>
              <a href={selected.href} target="_blank" rel="noreferrer">查看原始文件 ↗</a>
            </div>
            <div className="grammar-markdown speaking-markdown"><MarkdownViewer content={selected.content} /></div>
          </section>

          <div className="grammar-next-row speaking-next-row">
            <span>PDF 资料未读取、未展示、未加入打包文件</span>
            {selectedIndex + 1 < collectionModules.length && <button onClick={() => chooseModule(collectionModules[selectedIndex + 1].id)}>下一篇：{collectionModules[selectedIndex + 1].title} →</button>}
          </div>
        </main>
      </div>
    </div>
  );
}
