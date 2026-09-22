import { useState } from "react";

interface NavbarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  onOpenReserved: (moduleName: string) => void;
}

export default function Navbar({ currentRoute, onNavigate, onOpenReserved }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; route: string; type: "link" | "reserved"; badge?: string; tag?: string }[] = [
    { label: "首页", route: "#/", type: "link" },
    { label: "阅读真经", route: "#/reading", type: "link", badge: "全套5讲" },
    { label: "阅读考点词汇", route: "#/vocabulary", type: "link", badge: "训练" },
    { label: "语法", route: "#/grammar", type: "link", badge: "15讲" },
    { label: "写作", route: "#/writing", type: "link", badge: "3套" },
    { label: "口语", route: "#/speaking", type: "link", badge: "61篇" },
    { label: "听力", route: "#/listening", type: "link", badge: "111练习" },
  ];

  const handleItemClick = (item: typeof navItems[0]) => {
    setMobileMenuOpen(false);
    if (item.type === "link") {
      onNavigate(item.route);
    } else {
      onOpenReserved(item.label);
    }
  };

  const isActive = (route: string) => {
    if (route === "#/" && (currentRoute === "#/" || currentRoute === "" || currentRoute === "#")) return true;
    if (route === "#/reading" && currentRoute.startsWith("#/reading")) return true;
    if (route === "#/vocabulary" && currentRoute.startsWith("#/vocabulary")) return true;
    if (route === "#/grammar" && currentRoute.startsWith("#/grammar")) return true;
    if (route === "#/writing" && currentRoute.startsWith("#/writing")) return true;
    if (route === "#/speaking" && currentRoute.startsWith("#/speaking")) return true;
    if (route === "#/listening" && currentRoute.startsWith("#/listening")) return true;
    return false;
  };

  return (
    <header className="global-navbar">
      <div className="navbar-inner">
        <a
          href="#/"
          className="brand-logo"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#/");
          }}
        >
          <div className="logo-badge">
            <span className="logo-letter">I</span>
            <span className="logo-sparkle">★</span>
          </div>
          <div className="brand-text">
            <span className="brand-title">IELTS Master</span>
            <span className="brand-subtitle">雅思备考真经资料库</span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="desktop-nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`nav-link ${item.type === "link" && isActive(item.route) ? "active" : ""} ${item.type === "reserved" ? "nav-reserved" : ""}`}
              onClick={() => handleItemClick(item)}
            >
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge active-badge">{item.badge}</span>}
              {item.tag && <span className="nav-badge pending-badge">{item.tag}</span>}
            </button>
          ))}
        </nav>

        {/* Right tools */}
        <div className="navbar-right">
          <button
            className="quick-vocab-btn"
            onClick={() => onNavigate("#/vocabulary")}
          >
            <span>背单词</span>
            <i>→</i>
          </button>
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="切换菜单"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="mobile-nav-dropdown">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`mobile-nav-item ${item.type === "link" && isActive(item.route) ? "active" : ""}`}
              onClick={() => handleItemClick(item)}
            >
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge active-badge">{item.badge}</span>}
              {item.tag && <span className="nav-badge pending-badge">{item.tag}</span>}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
