import { useDeferredValue, useEffect, useMemo, useState } from "react";
import MarkdownViewer from "./MarkdownViewer";
import { writingCollections, writingModules, writingStats, type WritingModule, type WritingResource } from "../data/writingData";

const STORAGE_KEY = "ielts-writing-completed-modules";
type CollectionName = WritingModule["collection"];

interface WritingPageProps {
  initialModuleId?: string;
  onNavigate: (route: string) => void;
}

function readCompleted(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string" && writingModules.some((module) => module.id === item)) : [];
  } catch {
    return [];
  }
}

function WritingResourceViewer({ resource }: { resource: WritingResource }) {
  const [viewMode, setViewMode] = useState<"web" | "original">("web");
  useEffect(() => setViewMode("web"), [resource.id]);

  if (resource.type === "image") {
    return (
      <section className="grammar-resource-content image-resource">
        <div className="resource-toolbar">
          <div><strong>{resource.title}</strong><span>{resource.collection} · 题目图表</span></div>
          <a href={resource.href} target="_blank" rel="noreferrer">打开原图 ↗</a>
        </div>
        <div className="grammar-image-stage"><img src={resource.href} alt={resource.title} loading="lazy" /></div>
      </section>
    );
  }

  if (resource.type === "markdown") {
    return (
      <section className="grammar-resource-content writing-document">
        <div className="resource-toolbar">
          <div><strong>{resource.title}</strong><span>{resource.collection} · 完整 Markdown 讲义</span></div>
          <a href={resource.href} target="_blank" rel="noreferrer">查看原始文件 ↗</a>
        </div>
        <div className="grammar-markdown writing-markdown"><MarkdownViewer content={resource.content || ""} /></div>
      </section>
    );
  }

  return (
    <section className="grammar-resource-content">
      <div className="resource-toolbar pdf-toolbar">
        <div><strong>{resource.title}</strong><span>{resource.collection} · {resource.pageCount} 页完整讲义</span></div>
        <div className="resource-toolbar-actions">
          <div className="view-toggle" aria-label="切换讲义查看模式">
            <button className={viewMode === "web" ? "active" : ""} onClick={() => setViewMode("web")}>网页版</button>
            <button className={viewMode === "original" ? "active" : ""} onClick={() => setViewMode("original")}>原讲义</button>
          </div>
          <a href={resource.href} target="_blank" rel="noreferrer">新窗口打开 ↗</a>
        </div>
      </div>
      {viewMode === "original" ? (
        <div className="grammar-pdf-frame-wrap"><iframe src={resource.href} title={`${resource.title} 原讲义`} className="grammar-pdf-frame" /></div>
      ) : (
        <div className="grammar-pages">
          {resource.pages?.map((page) => (
            <article className={`grammar-page-card ${page.text ? "" : "visual-page"}`} key={page.number}>
              <div className="grammar-page-number">PAGE {String(page.number).padStart(2, "0")}</div>
              {page.text ? <div className="grammar-page-text">{page.text}</div> : (
                <div className="grammar-visual-page-hint">
                  <span>▧</span><strong>本页为图示或手写内容</strong>
                  <p>请在原讲义中查看完整页面。</p>
                  <a href={`${resource.href}#page=${page.number}`} target="_blank" rel="noreferrer">查看第 {page.number} 页 ↗</a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function WritingPage({ initialModuleId, onNavigate }: WritingPageProps) {
  const initialModule = writingModules.find((item) => item.id === initialModuleId) || writingModules[0];
  const [selectedModuleId, setSelectedModuleId] = useState(initialModule.id);
  const [selectedResourceId, setSelectedResourceId] = useState(initialModule.resources[0]?.id || "");
  const [query, setQuery] = useState("");
  const [collection, setCollection] = useState<CollectionName>(initialModule.collection);
  const [completed, setCompleted] = useState<string[]>(readCompleted);
  const deferredQuery = useDeferredValue(query);
  const selectedModule = writingModules.find((item) => item.id === selectedModuleId) || writingModules[0];
  const selectedResource = selectedModule.resources.find((item) => item.id === selectedResourceId) || selectedModule.resources[0];
  const collectionModules = writingModules.filter((item) => item.collection === selectedModule.collection);
  const selectedCollectionIndex = collectionModules.findIndex((item) => item.id === selectedModule.id);

  useEffect(() => {
    const next = writingModules.find((item) => item.id === initialModuleId);
    if (!next) return;
    setSelectedModuleId(next.id);
    setSelectedResourceId(next.resources[0]?.id || "");
    setCollection(next.collection);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [initialModuleId]);

  useEffect(() => window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed)), [completed]);

  const filteredModules = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "");
    const keyword = normalize(deferredQuery.trim());
    return writingModules.filter((module) => {
      if (module.collection !== collection) return false;
      if (!keyword) return true;
      const searchable = [module.title, module.description, ...module.resources.flatMap((resource) => [
        resource.title, resource.originalName, resource.content || "", ...(resource.pages?.map((page) => page.text) || []),
      ])].join("\n");
      return normalize(searchable).includes(keyword);
    });
  }, [collection, deferredQuery]);

  const chooseModule = (moduleId: string) => {
    const module = writingModules.find((item) => item.id === moduleId);
    if (!module) return;
    setSelectedModuleId(module.id);
    setSelectedResourceId(module.resources[0]?.id || "");
    setCollection(module.collection);
    window.history.replaceState(null, "", `#/writing/${module.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleComplete = () => setCompleted((items) => items.includes(selectedModule.id)
    ? items.filter((item) => item !== selectedModule.id)
    : [...items, selectedModule.id]);

  const completedPercent = Math.round((completed.length / writingModules.length) * 100);
  const chooseCollection = (name: CollectionName) => {
    const firstModule = writingModules.find((item) => item.collection === name);
    if (!firstModule) return;
    setCollection(name);
    setQuery("");
    chooseModule(firstModule.id);
  };

  return (
    <div className="grammar-page writing-page">
      <div className="grammar-topline">
        <nav className="grammar-breadcrumb"><button onClick={() => onNavigate("#/")}>首页</button><span>/</span><strong>雅思写作课程</strong></nav>
        <div className="grammar-progress-summary"><span>课程进度</span><strong>{completed.length}/{writingModules.length}</strong></div>
      </div>

      <header className="grammar-hero writing-hero">
        <div className="grammar-hero-copy">
          <span className="grammar-overline">IELTS WRITING · TASK 1 & TASK 2</span>
          <h1>从审题规划到高分范文<br /><em>搭建完整写作体系</em></h1>
          <p>整合 Simon 写作课程与新东方写作讲义，覆盖评分标准、Task 1 全图表和 Task 2 四大核心题型。</p>
        </div>
        <div className="grammar-hero-stats">
          <div><strong>{writingStats.collections}</strong><span>套独立课程</span></div>
          <div><strong>{writingStats.modules}</strong><span>节子课程</span></div>
          <div><strong>{writingStats.resources}</strong><span>份资料</span></div>
        </div>
      </header>

      <div className="grammar-progress-track writing-progress-track"><i style={{ width: `${completedPercent}%` }} /></div>

      <section className="writing-collection-tabs" aria-label="选择写作课程体系">
        {writingCollections.map((item, index) => (
          <button key={item.id} className={collection === item.name ? "active" : ""} onClick={() => chooseCollection(item.name)}>
            <span className="collection-index">0{index + 1}</span>
            <span className="collection-copy"><strong>{item.name}</strong><small>{item.subtitle}</small></span>
            <span className="collection-meta"><b>{item.modules} 讲</b><small>{item.status}</small></span>
          </button>
        ))}
      </section>

      <div className="grammar-layout">
        <aside className="grammar-course-nav writing-course-nav">
          <div className="grammar-search-wrap">
            <span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索题型、表达或范文" aria-label="搜索写作课程" />
            {query && <button onClick={() => setQuery("")} aria-label="清空搜索">×</button>}
          </div>
          <div className="writing-current-collection"><span>当前目录</span><strong>{collection}</strong></div>
          <div className="grammar-course-list">
            {filteredModules.map((module) => (
              <button key={module.id} className={`${selectedModule.id === module.id ? "active" : ""} ${completed.includes(module.id) ? "completed" : ""}`} onClick={() => chooseModule(module.id)}>
                <span className="course-number writing-file-kind">{module.collection === "新东方" ? "PDF" : "MD"}</span>
                <span className="course-name"><strong>{module.collection === "新东方" ? module.title.replace(/^\d+\s*·\s*/, "") : module.title}</strong><small>{module.resources.length} 份资料</small></span>
                <i>{completed.includes(module.id) ? "✓" : "›"}</i>
              </button>
            ))}
            {!filteredModules.length && <div className="grammar-no-result">没有找到相关写作内容</div>}
          </div>
        </aside>

        <main className="grammar-reader">
          <div className="grammar-lesson-head writing-lesson-head">
            <div><span>{selectedModule.collection.toUpperCase()} · LESSON {String(selectedCollectionIndex + 1).padStart(2, "0")}</span><h2>{selectedModule.title}</h2><p>{selectedModule.description}</p></div>
            <button className={completed.includes(selectedModule.id) ? "is-complete" : ""} onClick={toggleComplete}>{completed.includes(selectedModule.id) ? "✓ 已完成本课" : "标记本课完成"}</button>
          </div>

          <div className="grammar-resource-tabs writing-resource-tabs" role="tablist" aria-label="本课资料">
            {selectedModule.resources.map((resource, index) => (
              <button key={resource.id} role="tab" aria-selected={selectedResource?.id === resource.id} className={selectedResource?.id === resource.id ? "active" : ""} onClick={() => setSelectedResourceId(resource.id)}>
                <span>{resource.type === "pdf" ? "PDF" : resource.type === "markdown" ? "讲义" : "题图"}</span>
                <strong>{index + 1}. {resource.title}</strong>
              </button>
            ))}
          </div>

          {selectedResource && <WritingResourceViewer resource={selectedResource} />}

          <div className="grammar-next-row">
            <span>本课程完整保留原始讲义、题图与范文</span>
            {selectedCollectionIndex + 1 < collectionModules.length && <button onClick={() => chooseModule(collectionModules[selectedCollectionIndex + 1].id)}>下一课：{collectionModules[selectedCollectionIndex + 1].title} →</button>}
          </div>
        </main>
      </div>
    </div>
  );
}
