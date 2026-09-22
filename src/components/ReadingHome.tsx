import { readingLessons } from "../data/readingNotes";

interface ReadingHomeProps {
  onNavigate: (route: string) => void;
}

export default function ReadingHome({ onNavigate }: ReadingHomeProps) {
  return (
    <div className="reading-home-container">
      {/* Breadcrumb Header */}
      <div className="reading-hero">
        <nav className="reading-breadcrumb">
          <button onClick={() => onNavigate("#/")}>首页</button>
          <span>/</span>
          <span className="current">雅思阅读真经课程大厅</span>
        </nav>

        <div className="reading-hero-inner">
          <div className="hero-pill">
            <span>📚 IELTS READING MASTERCLASS</span>
          </div>
          <h1 className="reading-main-title">
            刘洪波雅思阅读真经
            <br />
            <span className="gradient-text">课程笔记与技巧全体系</span>
          </h1>
          <p className="reading-hero-desc">
            无损收录 4 节面授核心课程笔记与 1 套全题型做题技巧终极体系。
            <strong>严格不做过度概括，完整总结保留所有知识点与笔记细节</strong>，
            涵盖真经派方法论、三大拳法、定位词体系、7 大题型破解指南与 200 字总纲真言。
          </p>

          <div className="reading-meta-bar">
            <div className="meta-item">
              <span className="meta-icon">📄</span>
              <span>5 个独立深度讲义页</span>
            </div>
            <div className="meta-dot">·</div>
            <div className="meta-item">
              <span className="meta-icon">⏱️</span>
              <span>建议学习时长：3-5 小时系统通读</span>
            </div>
            <div className="meta-dot">·</div>
            <div className="meta-item">
              <span className="meta-icon">🎯</span>
              <span>目标分值：7.5 - 9.0 分</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Cards Grid */}
      <div className="reading-content-area">
        <div className="catalog-header">
          <div>
            <h2 className="catalog-title">全部课程与技巧大纲</h2>
            <p className="catalog-subtitle">点击任意课程卡片，即可进入该节课的完整笔记详情页研读。</p>
          </div>
          <button
            className="btn btn-technique-pill"
            onClick={() => onNavigate("#/reading/technique-system")}
          >
            <span>👑 直接查看技巧完整体系</span>
          </button>
        </div>

        <div className="lessons-stack">
          {readingLessons.map((lesson, idx) => (
            <div
              key={lesson.id}
              className={`lesson-card ${lesson.id === "technique-system" ? "technique-system-card" : ""}`}
              onClick={() => onNavigate(`#/reading/${lesson.id}`)}
            >
              <div className="lesson-left">
                <div className="lesson-badge-wrap">
                  <span className="lesson-seq" style={{ background: lesson.color }}>
                    {lesson.icon}
                  </span>
                  <div className="lesson-meta-labels">
                    <span className="lesson-number">{lesson.lessonNum}</span>
                    <span className="lesson-source">{lesson.date}</span>
                  </div>
                </div>

                <h3 className="lesson-title">{lesson.title}</h3>
                <p className="lesson-subtitle">{lesson.subtitle}</p>

                <div className="lesson-tags">
                  {lesson.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lesson-right">
                <div className="lesson-stats">
                  <span className="stat-pill">字数：{lesson.charCount.toLocaleString()} 字</span>
                  <span className="stat-pill">阅读：约 {lesson.readingMinutes} 分钟</span>
                  <span className="stat-pill">目录：{lesson.toc.length} 个考点</span>
                </div>

                <button
                  className="btn btn-enter-lesson"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate(`#/reading/${lesson.id}`);
                  }}
                >
                  <span>进入研读</span>
                  <i>→</i>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Learning Roadmap Tip */}
        <div className="reading-study-tip">
          <div className="tip-icon">💡</div>
          <div className="tip-content">
            <h4>真经派最佳研读建议：</h4>
            <ol>
              <li><strong>第 1~4 节课循序渐进</strong>：先建立“反对精读、提倡快速对比阅读”的核心观念，再掌握各类题型的标准化动作。</li>
              <li><strong>总纲标注法落地</strong>：在做剑桥真题时，务必将题干与原文的同义替换一一连线标出。</li>
              <li><strong>技巧体系考前巩固</strong>：考前一周重点研读《技巧总结》，熟背 200 字总纲真言与考场 60 分钟时间分配。</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
