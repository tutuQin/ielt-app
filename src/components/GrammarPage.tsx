import { useEffect, useMemo, useState } from "react";
import MarkdownViewer from "./MarkdownViewer";
import { grammarModules, grammarStats, type GrammarResource } from "../data/grammarData";

const STORAGE_KEY = "ielts-grammar-completed-modules";

interface GrammarPageProps {
  initialModuleId?: string;
  onNavigate: (route: string) => void;
}

function readCompletedModules(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function ResourceViewer({ resource }: { resource: GrammarResource }) {
  const [viewMode, setViewMode] = useState<"web" | "original">("web");

  useEffect(() => setViewMode("web"), [resource.id]);

  if (resource.type === "image") {
    return (
      <section className="grammar-resource-content image-resource">
        <div className="resource-toolbar">
          <div><strong>{resource.title}</strong><span>原始图示 · 可缩放查看</span></div>
          <a href={resource.href} target="_blank" rel="noreferrer">打开原图 ↗</a>
        </div>
        <div className="grammar-image-stage">
          <img src={resource.href} alt={resource.title} loading="lazy" />
        </div>
      </section>
    );
  }

  if (resource.type === "markdown") {
    return (
      <section className="grammar-resource-content">
        <div className="resource-toolbar">
          <div><strong>{resource.title}</strong><span>完整速记内容 · 网页排版</span></div>
          <a href={resource.href} target="_blank" rel="noreferrer">查看原始文件 ↗</a>
        </div>
        <div className="grammar-markdown"><MarkdownViewer content={resource.content || ""} /></div>
      </section>
    );
  }

  const extractedPages = resource.pages?.filter((page) => page.text.trim()) || [];
  return (
    <section className="grammar-resource-content">
      <div className="resource-toolbar pdf-toolbar">
        <div>
          <strong>{resource.title}</strong>
          <span>{resource.pageCount} 页 · 完整讲义</span>
        </div>
        <div className="resource-toolbar-actions">
          <div className="view-toggle" aria-label="切换讲义查看模式">
            <button className={viewMode === "web" ? "active" : ""} onClick={() => setViewMode("web")}>网页版</button>
            <button className={viewMode === "original" ? "active" : ""} onClick={() => setViewMode("original")}>原讲义</button>
          </div>
          <a href={resource.href} target="_blank" rel="noreferrer">新窗口打开 ↗</a>
        </div>
      </div>

      {viewMode === "original" ? (
        <div className="grammar-pdf-frame-wrap">
          <iframe src={resource.href} title={`${resource.title} 原讲义`} className="grammar-pdf-frame" />
        </div>
      ) : (
        <div className="grammar-pages">
          {resource.pages?.map((page) => (
            <article className={`grammar-page-card ${page.text ? "" : "visual-page"}`} key={page.number}>
              <div className="grammar-page-number">PAGE {String(page.number).padStart(2, "0")}</div>
              {page.text ? (
                <div className="grammar-page-text">{page.text}</div>
              ) : (
                <div className="grammar-visual-page-hint">
                  <span>▧</span>
                  <strong>本页为图示或手写内容</strong>
                  <p>文本提取无法完整还原，已保留在原讲义中。</p>
                  <a href={`${resource.href}#page=${page.number}`} target="_blank" rel="noreferrer">查看原讲义第 {page.number} 页 ↗</a>
                </div>
              )}
            </article>
          ))}
          {!extractedPages.length && (
            <div className="grammar-empty-extraction">此讲义为图像型内容，请切换到“原讲义”查看。</div>
          )}
        </div>
      )}
    </section>
  );
}

export default function GrammarPage({ initialModuleId, onNavigate }: GrammarPageProps) {
  const initialModule = grammarModules.find((item) => item.id === initialModuleId) || grammarModules[0];
  const [selectedModuleId, setSelectedModuleId] = useState(initialModule.id);
  const [selectedResourceId, setSelectedResourceId] = useState(initialModule.resources[0]?.id || "");
  const [query, setQuery] = useState("");
  const [completed, setCompleted] = useState<string[]>(readCompletedModules);
  const selectedModule = grammarModules.find((item) => item.id === selectedModuleId) || grammarModules[0];
  const selectedResource = selectedModule.resources.find((item) => item.id === selectedResourceId) || selectedModule.resources[0];

  useEffect(() => {
    const next = grammarModules.find((item) => item.id === initialModuleId);
    if (!next) return;
    setSelectedModuleId(next.id);
    setSelectedResourceId(next.resources[0]?.id || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [initialModuleId]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
  }, [completed]);

  const filteredModules = useMemo(() => {
    const normalizeSearch = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "");
    const keyword = normalizeSearch(query.trim());
    if (!keyword) return grammarModules;
    return grammarModules.filter((module) => {
      const searchable = [
        module.title,
        module.description,
        ...module.resources.flatMap((resource) => [
          resource.title,
          resource.originalName,
          resource.content || "",
          ...(resource.pages?.map((page) => page.text) || []),
        ]),
      ].join("\n");
      return normalizeSearch(searchable).includes(keyword);
    });
  }, [query]);

  const chooseModule = (moduleId: string) => {
    const module = grammarModules.find((item) => item.id === moduleId);
    if (!module) return;
    setSelectedModuleId(module.id);
    setSelectedResourceId(module.resources[0]?.id || "");
    window.history.replaceState(null, "", `#/grammar/${module.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleComplete = () => {
    setCompleted((items) => items.includes(selectedModule.id)
      ? items.filter((item) => item !== selectedModule.id)
      : [...items, selectedModule.id]);
  };

  const completedPercent = Math.round((completed.length / grammarModules.length) * 100);

  return (
    <div className="grammar-page">
      <div className="grammar-topline">
        <nav className="grammar-breadcrumb">
          <button onClick={() => onNavigate("#/")}>首页</button><span>/</span><strong>雅思核心语法</strong>
        </nav>
        <div className="grammar-progress-summary"><span>课程进度</span><strong>{completed.length}/{grammarModules.length}</strong></div>
      </div>

      <header className="grammar-hero">
        <div className="grammar-hero-copy">
          <span className="grammar-overline">IELTS GRAMMAR · 完整课程</span>
          <h1>从句子骨架到长难句<br /><em>系统搭建雅思语法能力</em></h1>
          <p>按原课程顺序整理全部讲义、速记笔记和思维导图。重复主题合并为同一模块，原始内容不删减。</p>
        </div>
        <div className="grammar-hero-stats">
          <div><strong>{grammarStats.modules}</strong><span>课程模块</span></div>
          <div><strong>{grammarStats.resources}</strong><span>份完整资料</span></div>
          <div><strong>{grammarStats.pdfPages}</strong><span>页 PDF 讲义</span></div>
        </div>
      </header>

      <div className="grammar-progress-track"><i style={{ width: `${completedPercent}%` }} /></div>

      <div className="grammar-layout">
        <aside className="grammar-course-nav">
          <div className="grammar-search-wrap">
            <span>⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索课程全部内容" aria-label="搜索语法课程" />
            {query && <button onClick={() => setQuery("")} aria-label="清空搜索">×</button>}
          </div>
          <div className="grammar-course-list">
            {filteredModules.map((module) => (
              <button key={module.id} className={`${selectedModule.id === module.id ? "active" : ""} ${completed.includes(module.id) ? "completed" : ""}`} onClick={() => chooseModule(module.id)}>
                <span className="course-number">{String(module.number).padStart(2, "0")}</span>
                <span className="course-name"><strong>{module.title}</strong><small>{module.resources.length} 份资料</small></span>
                <i>{completed.includes(module.id) ? "✓" : "›"}</i>
              </button>
            ))}
            {!filteredModules.length && <div className="grammar-no-result">没有找到相关课程内容</div>}
          </div>
        </aside>

        <main className="grammar-reader">
          <div className="grammar-lesson-head">
            <div>
              <span>LESSON {String(selectedModule.number).padStart(2, "0")}</span>
              <h2>{selectedModule.title}</h2>
              <p>{selectedModule.description}</p>
            </div>
            <button className={completed.includes(selectedModule.id) ? "is-complete" : ""} onClick={toggleComplete}>
              {completed.includes(selectedModule.id) ? "✓ 已完成本课" : "标记本课完成"}
            </button>
          </div>

          <div className="grammar-resource-tabs" role="tablist" aria-label="本课资料">
            {selectedModule.resources.map((resource, index) => (
              <button key={resource.id} role="tab" aria-selected={selectedResource?.id === resource.id} className={selectedResource?.id === resource.id ? "active" : ""} onClick={() => setSelectedResourceId(resource.id)}>
                <span>{resource.type === "pdf" ? "PDF" : resource.type === "markdown" ? "笔记" : "图示"}</span>
                <strong>{index + 1}. {resource.title}</strong>
              </button>
            ))}
          </div>

          {selectedResource && <ResourceViewer resource={selectedResource} />}

          <div className="grammar-next-row">
            <span>当前模块资料均可通过上方标签切换查看</span>
            {selectedModule.number < grammarModules.length && (
              <button onClick={() => chooseModule(grammarModules[selectedModule.number].id)}>下一课：{grammarModules[selectedModule.number].title} →</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
