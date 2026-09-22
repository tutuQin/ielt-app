import { useMemo } from "react";
import { marked } from "marked";

interface MarkdownViewerProps {
  content: string;
  fontSize?: number;
}

export default function MarkdownViewer({ content, fontSize = 16 }: MarkdownViewerProps) {
  const html = useMemo(() => {
    marked.use({
      gfm: true,
      breaks: true,
      renderer: {
        heading({ depth, text }: any) {
          const clean = text
            .replace(/<[^>]+>/g, "")
            .replace(/[^\w\u4e00-\u9fff\-]+/g, "-")
            .toLowerCase()
            .replace(/^-+|-+$/g, "");
          return `<h${depth} id="${clean}" class="reading-heading h${depth}"><a href="#${clean}" class="heading-anchor" aria-hidden="true">#</a><span>${text}</span></h${depth}>\n`;
        },
        blockquote({ text }: any) {
          let alertClass = "quote-default";
          if (text.includes("口诀") || text.includes("真言") || text.includes("核心思想")) {
            alertClass = "quote-highlight";
          } else if (text.includes("注意") || text.includes("避坑") || text.includes("禁忌")) {
            alertClass = "quote-warning";
          } else if (text.includes("法则") || text.includes("原则") || text.includes("体系")) {
            alertClass = "quote-rule";
          }
          return `<blockquote class="reading-quote ${alertClass}">${text}</blockquote>\n`;
        }
      }
    });

    return marked.parse(content) as string;
  }, [content]);

  return (
    <article
      className="markdown-body reading-article"
      style={{ fontSize: `${fontSize}px` }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
