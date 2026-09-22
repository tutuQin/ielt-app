interface ReservedModalProps {
  moduleName: string | null;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

const moduleDetails: Record<string, { title: string; subtitle: string; icon: string; tag: string; features: string[]; eta: string }> = {
  "听力": {
    title: "雅思听力真经模块",
    subtitle: "从“被动接收”到“主动预判”的听觉训练系统",
    icon: "🎧",
    tag: "资料整理中",
    eta: "近期上线",
    features: [
      "179 核心听力考点词汇库与音频精听跟读",
      "三大信号词体系（转折、因果、举例）与出题节奏预判",
      "长数字、拼写、日期与干扰项瞬间识别排雷",
      "Section 1~4 全题型（填空、选择、地图、匹配）解法拆解"
    ]
  },
  "口语": {
    title: "雅思口语题库与语料库",
    subtitle: "告别死记硬背，构建即兴逻辑表达流",
    icon: "🎙️",
    tag: "资料整理中",
    eta: "近期上线",
    features: [
      "2026 最新换题季高频真题题库与参考思路",
      "Part 1 快速展开三步法（观点 + 原因 + 举例）",
      "Part 2 个人故事万能母题故事库与串题技巧",
      "Part 3 深度学术思辨与逻辑拓展句型"
    ]
  },
  "写作": {
    title: "雅思写作真经与高分逻辑",
    subtitle: "摆脱假大空套句，建立严密学术论证链",
    icon: "✍️",
    tag: "资料整理中",
    eta: "近期上线",
    features: [
      "Task 1 小作文图表（动态、静态、地图、流程图）高分表达库",
      "Task 2 大作文 Discuss / Agree / Report 论点生成逻辑链",
      "考官最痛恨的模板句识别与地道学术改写",
      "从 6.0 到 7.5+ 评分标准关键提分动作拆解"
    ]
  },
  "语法": {
    title: "雅思核心语法与长难句剖析",
    subtitle: "针对雅思阅读与写作的高效实用语法系统",
    icon: "📐",
    tag: "资料整理中",
    eta: "近期上线",
    features: [
      "长难句三步定位与骨架拆解法（快速提取主谓宾）",
      "定语从句、名词性从句与状语从句在写作中的自然融合",
      "非谓语动词（分词短语）与独立主格结构提分技巧",
      "学术化被动语态与强调倒装句式规范应用"
    ]
  }
};

export default function ReservedModal({ moduleName, onClose, onNavigate }: ReservedModalProps) {
  if (!moduleName) return null;
  const detail = moduleDetails[moduleName] || {
    title: `${moduleName} 模块`,
    subtitle: "优质备考资料正在系统化编排整理中",
    icon: "⏳",
    tag: "资料整理中",
    eta: "即将上线",
    features: [
      "真题高频核心考点梳理",
      "权威名师方法论体系沉淀",
      "标准化做题动作指导与练习",
      "交互式测评与错题复盘闭环"
    ]
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="reserved-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="关闭弹窗">✕</button>
        <div className="modal-badge-row">
          <span className="modal-icon">{detail.icon}</span>
          <span className="modal-status-badge">{detail.tag} · {detail.eta}</span>
        </div>
        <h2 className="modal-title">{detail.title}</h2>
        <p className="modal-subtitle">{detail.subtitle}</p>

        <div className="modal-features-card">
          <h4>核心规划内容：</h4>
          <ul>
            {detail.features.map((item, idx) => (
              <li key={idx}>
                <span className="bullet">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="modal-actions">
          <button
            className="btn primary"
            onClick={() => {
              onClose();
              onNavigate("#/reading");
            }}
          >
            先去学习阅读真经 <span>→</span>
          </button>
          <button
            className="btn secondary"
            onClick={() => {
              onClose();
              onNavigate("#/vocabulary");
            }}
          >
            去背考点词
          </button>
        </div>
      </div>
    </div>
  );
}
