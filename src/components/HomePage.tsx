import { readingLessons } from "../data/readingNotes";

interface HomePageProps {
  onNavigate: (route: string) => void;
  onOpenReserved: (moduleName: string) => void;
}

export default function HomePage({ onNavigate, onOpenReserved }: HomePageProps) {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-glow"></div>
        <div className="hero-badge">
          <span className="hero-spark">✦</span>
          <span>IELTS MASTER 备考真经资料库</span>
        </div>
        <h1 className="hero-title">
          雅思考试全科资料合集
          <br />
          <span className="gradient-text">把技巧与同义替换练成条件反射</span>
        </h1>
        <p className="hero-desc">
          系统收录刘洪波雅思阅读真经派完整面授课程笔记、7 大核心题型解法、三大拳法体系，
          搭配真题高频考点词与同义替换智能背诵训练。
        </p>

        <div className="hero-cta-group">
          <button
            className="btn btn-hero-primary"
            onClick={() => onNavigate("#/reading")}
          >
            <span>研读阅读真经课程（全套5讲）</span>
            <i>→</i>
          </button>
          <button
            className="btn btn-hero-secondary"
            onClick={() => onNavigate("#/vocabulary")}
          >
            <span>开始考点词背诵训练</span>
            <span className="btn-icon">⚡</span>
          </button>
        </div>

        {/* Quick Stats Bar */}
        <div className="stats-banner">
          <div className="stat-card">
            <span className="stat-number">6 大</span>
            <span className="stat-label">备考专项板块</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-card">
            <span className="stat-number">5 篇</span>
            <span className="stat-label">阅读真经深度大课</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-card">
            <span className="stat-number">539+</span>
            <span className="stat-label">核心考点词替换对</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-card">
            <span className="stat-number">100%</span>
            <span className="stat-label">讲义笔记无损收录</span>
          </div>
        </div>
      </section>

      {/* Main Modules Grid */}
      <section className="modules-section">
        <div className="section-head">
          <div>
            <p className="section-eyebrow">MODULES OVERVIEW</p>
            <h2 className="section-title">全科备考核心板块</h2>
          </div>
          <p className="section-subtitle">
            听说读写四科协同，搭配语法与考点词基础，打造全方位的雅思冲刺知识图谱。
          </p>
        </div>

        <div className="modules-grid">
          {/* Module 1: 阅读 Reading (Featured Active) */}
          <div className="module-card featured-reading-card">
            <div className="card-top-glow"></div>
            <div className="module-header">
              <div className="module-icon-wrap icon-reading">📖</div>
              <div className="module-badges">
                <span className="badge badge-primary">重点核心</span>
                <span className="badge badge-active">已上线 · 全套5讲</span>
              </div>
            </div>
            <h3 className="module-title">雅思阅读真经派体系</h3>
            <p className="module-desc">
              无损还原刘洪波老师面授核心课笔记与做题技巧体系。涵盖“三大拳法”、总纲标注法、同义替换底层逻辑及 7 大题型破解步骤。
            </p>

            <div className="reading-quick-list">
              <p className="quick-list-title">课程目录速览：</p>
              <div className="quick-chip-group">
                {readingLessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    className="quick-chip"
                    onClick={() => onNavigate(`#/reading/${lesson.id}`)}
                    title={lesson.title}
                  >
                    <span>{lesson.lessonNum}</span>
                    <small>{lesson.title.split("：")[1] || lesson.title}</small>
                  </button>
                ))}
              </div>
            </div>

            <button
              className="module-btn btn-reading"
              onClick={() => onNavigate("#/reading")}
            >
              <span>进入阅读课程大厅</span>
              <i>→</i>
            </button>
          </div>

          {/* Module 2: 单词 Vocabulary (Active) */}
          <div className="module-card featured-vocab-card">
            <div className="module-header">
              <div className="module-icon-wrap icon-vocab">💡</div>
              <div className="module-badges">
                <span className="badge badge-active">已上线 · 交互训练</span>
              </div>
            </div>
            <h3 className="module-title">考点词与同义替换背诵</h3>
            <p className="module-desc">
              基于《剑桥雅思阅读考点词真经》，把题干命题词与原文改写词练成肌肉记忆。支持真人英音发音、认识/不认识即时判定与错词智能复盘。
            </p>

            <div className="vocab-subfeatures">
              <div className="subfeature-item">
                <span className="sub-num">01</span>
                <div>
                  <strong>考点词训练</strong>
                  <p>逐一击破真题命题方式词，掌握同义改写</p>
                </div>
              </div>
              <div className="subfeature-item">
                <span className="sub-num">02</span>
                <div>
                  <strong>488 汇总词</strong>
                  <p>考前快速过词，过滤生词建立专项错词库</p>
                </div>
              </div>
            </div>

            <button
              className="module-btn btn-vocab"
              onClick={() => onNavigate("#/vocabulary")}
            >
              <span>开始背单词</span>
              <i>→</i>
            </button>
          </div>

          {/* Module 3: 听力 Listening */}
          <div className="module-card listening-module-card">
            <div className="module-header">
              <div className="module-icon-wrap icon-listening">🎧</div>
              <span className="badge badge-active">已上线 · 课程 + 练习</span>
            </div>
            <h3 className="module-title">雅思听力真经</h3>
            <p className="module-desc">
              34 篇课程与复盘讲义，搭配 111 张剑桥真题精听卡。支持倍速循环、Part 筛选、双语原文与录音跟读。
            </p>
            <button className="module-btn btn-listening" onClick={() => onNavigate("#/listening")}><span>进入听力训练</span><i>→</i></button>
          </div>

          {/* Module 4: 口语 Speaking */}
          <div
            className="module-card speaking-module-card"
          >
            <div className="module-header">
              <div className="module-icon-wrap icon-speaking">🎙️</div>
              <span className="badge badge-active">已上线 · 61篇讲义</span>
            </div>
            <h3 className="module-title">雅思口语题库与语料</h3>
            <p className="module-desc">
              2026 换题季高频题库、Part 1~3 逻辑答题链骨架、地道高分俚语与同义替换语料、防卡壳即兴逻辑流。
            </p>
            <button className="module-btn btn-speaking" onClick={() => onNavigate("#/speaking")}>
              <span>进入口语课程</span>
              <i>→</i>
            </button>
          </div>

          {/* Module 5: 写作 Writing */}
          <div
            className="module-card writing-module-card"
          >
            <div className="module-header">
              <div className="module-icon-wrap icon-writing">✍️</div>
              <span className="badge badge-active">已上线 · 3套课程</span>
            </div>
            <h3 className="module-title">雅思写作真经与高分逻辑</h3>
            <p className="module-desc">
              Task 1 小作文图表（动态/静态/流程图）表达库、Task 2 Discuss/Agree 逻辑链与防假大空论述指南。
            </p>
            <button className="module-btn btn-writing" onClick={() => onNavigate("#/writing")}>
              <span>进入写作课程</span>
              <i>→</i>
            </button>
          </div>

          {/* Module 6: 语法 Grammar */}
          <div
            className="module-card grammar-module-card"
          >
            <div className="module-header">
              <div className="module-icon-wrap icon-grammar">📐</div>
              <span className="badge badge-active">已上线 · 全套15讲</span>
            </div>
            <h3 className="module-title">雅思长难句与核心语法</h3>
            <p className="module-desc">
              长难句三步定位与骨架拆解法、三大复合从句写作融合、非谓语分词短语与学术倒装句式精析。
            </p>
            <button className="module-btn btn-grammar" onClick={() => onNavigate("#/grammar")}>
              <span>进入语法课程</span>
              <i>→</i>
            </button>
          </div>
        </div>
      </section>

      {/* Methodology Spotlight Section */}
      <section className="spotlight-section">
        <div className="section-head">
          <p className="section-eyebrow">METHODOLOGY ESSENCE</p>
          <h2 className="section-title">真经派三大底层支柱</h2>
          <p className="section-subtitle">
            不靠死记硬背与全文精读，以标准化做题动作实现高正确率与速度的双重突破。
          </p>
        </div>

        <div className="spotlight-grid">
          <div className="spotlight-card">
            <div className="spotlight-badge">支柱 01</div>
            <h3>定位 + 同义替换</h3>
            <p className="spotlight-motto">“农夫山泉理念：我们不生产答案，我们只是答案的搬运工”</p>
            <p className="spotlight-text">
              雅思阅读本质是一场“连连看”信息匹配游戏。解题关键不在于词汇量大小，而在于能否在海量文本中快速定位考点句，并识别出题干与原文之间的语义改写（Paraphrase）。
            </p>
          </div>

          <div className="spotlight-card">
            <div className="spotlight-badge">支柱 02</div>
            <h3>三大拳法解密做题顺序</h3>
            <p className="spotlight-motto">“顺序出题直接做，乱序匹配最后攻”</p>
            <p className="spotlight-text">
              <strong>第一类·职权题型</strong>：判断/填空顺着做；<br />
              <strong>第二类·还我漂亮拳</strong>：Heading题坚决后做，借助细节题骨架反推标题；<br />
              <strong>第三类·面目全非掌</strong>：乱序段落信息匹配放全篇最后解决。
            </p>
          </div>

          <div className="spotlight-card">
            <div className="spotlight-badge">支柱 03</div>
            <h3>总纲标注法（动作标准化）</h3>
            <p className="spotlight-motto">“正确率优先，熟练后速度自然提升”</p>
            <p className="spotlight-text">
              训练初期严禁盲目追求速度。用笔将题干中的每一个关键实词与原文对应点标注连线，确保每一个答案都来自于原文的证据链，把标准动作刻进潜意识。
            </p>
          </div>
        </div>

        {/* 200字总纲真言展示框 */}
        <div className="rhyme-spotlight-box">
          <div className="rhyme-header">
            <div>
              <span className="rhyme-badge">考场必背口诀</span>
              <h3>雅思阅读真经 200 字总纲真言</h3>
            </div>
            <button
              className="rhyme-link-btn"
              onClick={() => onNavigate("#/reading/technique-system")}
            >
              查看技巧体系全文 <i>→</i>
            </button>
          </div>
          <div className="rhyme-content">
            <p>雅思阅读先看题，定位快寻觅。两种题后做，优先细节题。</p>
            <p>同义替换多，单词有灵犀。填词有规律，前后找痕迹。</p>
            <p>并列需细查，生词不用疑。填表填图题，一见笑眯眯。</p>
            <p>顺藤能摸瓜，按图可索骥。答案常集中，原是送分题。</p>
            <p>段落选标题，连锁不简单。段中找两点，中心藏后边。</p>
            <p>判断实不难，真假未提及。末题少驳斥，首题少NG。</p>
            <p>我有七种意，天下剑桥题。多选找并列，单选是四题。</p>
            <p>如遇选标题，末段加大意。匹配乱序多，定位找同义。</p>
            <p>段落含信息，小心有NB。莫夸境界高，无招胜有招。</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="portal-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <strong>IELTS Master · 雅思备考真经资料库</strong>
            <p>全科资料整合 · 名师讲义精析 · 考点词智能训练系统</p>
          </div>
          <div className="footer-links">
            <button onClick={() => onNavigate("#/")}>门户首页</button>
            <button onClick={() => onNavigate("#/reading")}>阅读课程</button>
            <button onClick={() => onNavigate("#/vocabulary")}>考点词背诵</button>
          </div>
        </div>
        <div className="footer-copyright">
          <span>整理自真题备考讲义与权威学习笔记 · 仅供个人备考研读</span>
        </div>
      </footer>
    </div>
  );
}
