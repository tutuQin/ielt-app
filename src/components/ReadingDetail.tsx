import { useState, useEffect, useMemo } from "react";
import { readingLessons, ReadingLesson } from "../data/readingNotes";
import MarkdownViewer from "./MarkdownViewer";

interface ReadingDetailProps {
  lessonId: string;
  onNavigate: (route: string) => void;
}

export default function ReadingDetail({ lessonId, onNavigate }: ReadingDetailProps) {
  const [fontSize, setFontSize] = useState<number>(16);
  const [activeAnchor, setActiveAnchor] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [tocFilter, setTocFilter] = useState<string>("");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);

  // Find current lesson
  const currentIndex = readingLessons.findIndex((l) => l.id === lessonId);
  const lesson: ReadingLesson = readingLessons[currentIndex >= 0 ? currentIndex : 0];
  const prevLesson = currentIndex > 0 ? readingLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < readingLessons.length - 1 ? readingLessons[currentIndex + 1] : null;

  // Scroll to top and reset search on lesson change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTocFilter("");
    setScrollProgress(0);
  }, [lessonId]);

  // Track active heading & scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        setScrollProgress(progress);
      }
      setShowBackToTop(scrollY > 400);

      const headings = Array.from(document.querySelectorAll(".reading-heading"));
      const scrollPos = scrollY + 140;

      for (let i = headings.length - 1; i >= 0; i--) {
        const el = headings[i] as HTMLElement;
        if (el.offsetTop <= scrollPos) {
          setActiveAnchor(el.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lessonId]);

  const handleTocClick = (e: React.MouseEvent, anchor: string) => {
    e.preventDefault();
    const target = document.getElementById(anchor);
    if (target) {
      const top = target.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top, behavior: "smooth" });
      setActiveAnchor(anchor);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filtered TOC
  const filteredToc = useMemo(() => {
    if (!tocFilter.trim()) return lesson.toc;
    const query = tocFilter.toLowerCase();
    return lesson.toc.filter((item) => item.text.toLowerCase().includes(query));
  }, [lesson.toc, tocFilter]);

  return (
    <div className="reading-detail-wrapper">
      {/* Top Sticky Reader Header */}
      <header className="reader-toolbar">
        {/* Ambient reading progress line */}
        <div
          className="reading-progress-track"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />

        <div className="toolbar-inner">
          <div className="toolbar-left">
            <button
              className="toolbar-back-btn"
              onClick={() => onNavigate("#/reading")}
            >
              <i>←</i>
              <span>返回目录</span>
            </button>
            <span className="toolbar-divider">/</span>
            <span className="toolbar-current-title">
              {lesson.lessonNum} · {lesson.title.split("：")[1] || lesson.title}
            </span>
          </div>

          <div className="toolbar-actions">
            {/* Font size adjustment */}
            <div className="font-size-control">
              <span className="font-label">字号</span>
              <button
                className="font-btn"
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                title="缩小字号"
                disabled={fontSize <= 14}
              >
                A-
              </button>
              <span className="font-current-val">{fontSize}</span>
              <button
                className="font-btn"
                onClick={() => setFontSize((s) => Math.min(22, s + 1))}
                title="放大字号"
                disabled={fontSize >= 22}
              >
                A+
              </button>
            </div>

            {/* Quick Share / Copy link */}
            <button className="toolbar-tool-btn" onClick={handleCopyLink}>
              {copied ? "✓ 已复制" : "🔗 分享"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="reader-layout-container">
        {/* Left Sticky Table of Contents (TOC) */}
        <aside className="reader-toc-sidebar">
          <div className="toc-card">
            <div className="toc-header">
              <span className="toc-icon">📑</span>
              <h4>本课知识点目录</h4>
            </div>
            <p className="toc-meta">共收录 {lesson.toc.length} 个核心要点</p>

            {/* Quick Filter Input */}
            <div className="toc-search-box">
              <input
                type="text"
                placeholder="快速搜索要点 / 口诀..."
                value={tocFilter}
                onChange={(e) => setTocFilter(e.target.value)}
                className="toc-filter-input"
              />
              {tocFilter && (
                <button
                  className="toc-clear-btn"
                  onClick={() => setTocFilter("")}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="toc-scroll-area">
              {filteredToc.length === 0 ? (
                <p className="toc-empty-hint">未找到匹配的要点</p>
              ) : (
                <ul className="toc-list">
                  {filteredToc.map((item, idx) => (
                    <li
                      key={idx}
                      className={`toc-item level-${item.level} ${activeAnchor === item.anchor ? "toc-active" : ""}`}
                    >
                      <a
                        href={`#${item.anchor}`}
                        onClick={(e) => handleTocClick(e, item.anchor)}
                      >
                        <span className="toc-indicator"></span>
                        <span className="toc-text">{item.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="toc-footer">
              <button
                className="toc-home-btn"
                onClick={() => onNavigate("#/reading")}
              >
                <span>全部 5 讲目录</span>
                <i>→</i>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Article Container */}
        <main className="reader-main-content">
          <div className="article-sheet">
            {/* Article Head Banner */}
            <header className="article-header">
              <div className="article-badge-row">
                <span className="badge-lesson-tag" style={{ borderColor: lesson.color, color: lesson.color }}>
                  {lesson.lessonNum}
                </span>
                <span className="badge-date">{lesson.date}</span>
                <span className="badge-stats">{lesson.charCount.toLocaleString()} 字 · 约 {lesson.readingMinutes} 分钟</span>
              </div>

              <h1 className="article-title">{lesson.title}</h1>
              <p className="article-subtitle">{lesson.subtitle}</p>

              <div className="article-tags-row">
                {lesson.tags.map((tag) => (
                  <span key={tag} className="article-tag">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="article-divider"></div>
            </header>

            {/* Markdown Document Body */}
            <MarkdownViewer content={lesson.content} fontSize={fontSize} />

            {/* Article Bottom Navigation */}
            <footer className="article-bottom-nav">
              <div className="nav-buttons-row">
                {prevLesson ? (
                  <button
                    className="btn btn-prev-lesson"
                    onClick={() => onNavigate(`#/reading/${prevLesson.id}`)}
                  >
                    <span className="btn-direction">← 上一讲</span>
                    <strong className="btn-lesson-name">{prevLesson.lessonNum} {prevLesson.title.split("：")[1] || prevLesson.title}</strong>
                  </button>
                ) : (
                  <div className="btn-placeholder"></div>
                )}

                <button
                  className="btn btn-catalog-center"
                  onClick={() => onNavigate("#/reading")}
                >
                  <span>返回课程大厅</span>
                </button>

                {nextLesson ? (
                  <button
                    className="btn btn-next-lesson"
                    onClick={() => onNavigate(`#/reading/${nextLesson.id}`)}
                  >
                    <span className="btn-direction">下一讲 →</span>
                    <strong className="btn-lesson-name">{nextLesson.lessonNum} {nextLesson.title.split("：")[1] || nextLesson.title}</strong>
                  </button>
                ) : (
                  <div className="btn-placeholder"></div>
                )}
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Floating Back-to-Top Button */}
      {showBackToTop && (
        <button
          className="floating-back-to-top"
          onClick={scrollToTop}
          aria-label="返回顶部"
        >
          ↑
        </button>
      )}
    </div>
  );
}
