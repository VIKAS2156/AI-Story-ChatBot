"use client";

// Minimal, dependency-free markdown renderer for the generated
// blueprint. Supports headings, bold, inline code, lists, blockquotes
// and paragraphs — enough for ReqAlign's output without pulling in a
// heavy library. Input is trusted (model/our own output).

function renderInline(text) {
  // Escape angle brackets first to avoid raw HTML injection.
  let safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  safe = safe
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+?)`/g, "<code>$1</code>");
  return safe;
}

export default function Markdown({ content = "", className = "" }) {
  const lines = content.split("\n");
  const blocks = [];
  let listBuffer = [];
  let listType = null;

  const flushList = (key) => {
    if (!listBuffer.length) return;
    const items = listBuffer.map((t, i) => (
      <li key={i} dangerouslySetInnerHTML={{ __html: renderInline(t) }} />
    ));
    blocks.push(
      listType === "ol" ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>
    );
    listBuffer = [];
    listType = null;
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(`l-${idx}`);
      return;
    }
    if (/^###\s+/.test(trimmed)) {
      flushList(`l-${idx}`);
      blocks.push(<h3 key={idx} dangerouslySetInnerHTML={{ __html: renderInline(trimmed.replace(/^###\s+/, "")) }} />);
    } else if (/^##\s+/.test(trimmed)) {
      flushList(`l-${idx}`);
      blocks.push(<h2 key={idx} dangerouslySetInnerHTML={{ __html: renderInline(trimmed.replace(/^##\s+/, "")) }} />);
    } else if (/^#\s+/.test(trimmed)) {
      flushList(`l-${idx}`);
      blocks.push(<h1 key={idx} dangerouslySetInnerHTML={{ __html: renderInline(trimmed.replace(/^#\s+/, "")) }} />);
    } else if (/^>\s+/.test(trimmed)) {
      flushList(`l-${idx}`);
      blocks.push(<blockquote key={idx} dangerouslySetInnerHTML={{ __html: renderInline(trimmed.replace(/^>\s+/, "")) }} />);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (listType !== "ul") flushList(`l-${idx}`);
      listType = "ul";
      listBuffer.push(trimmed.replace(/^[-*]\s+/, ""));
    } else if (/^\d+\.\s+/.test(trimmed)) {
      if (listType !== "ol") flushList(`l-${idx}`);
      listType = "ol";
      listBuffer.push(trimmed.replace(/^\d+\.\s+/, ""));
    } else {
      flushList(`l-${idx}`);
      blocks.push(<p key={idx} dangerouslySetInnerHTML={{ __html: renderInline(trimmed) }} />);
    }
  });
  flushList("l-final");

  return <div className={`markdown-body ${className}`}>{blocks}</div>;
}
