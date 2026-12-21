"use client";

import { useEffect } from "react";
import { marked } from "marked";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import { renderLayoutImage } from "@/app/lib/imageLayout";
import { escapeHtml, sanitizeHtml } from "@/app/lib/sanitizeHtml";

// Renderer sama dengan pemutar /kursus.
const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

const articleRenderer = new marked.Renderer();
articleRenderer.code = ({ text, lang }) => {
  let language = "plaintext";
  let title: string | null = null;
  if (lang) {
    const match = lang.match(/^\w+/);
    if (match) language = hljs.getLanguage(match[0]) ? match[0] : "plaintext";
    const titleMatch = lang.match(/title="(.+?)"/);
    if (titleMatch) title = titleMatch[1];
  }
  let highlighted = "";
  try { highlighted = hljs.highlight(text, { language }).value; }
  catch { highlighted = hljs.highlightAuto(text).value; }
  const encoded = encodeURIComponent(text);
  const cleanText = text.trim().toLowerCase();
  const cliKeywords = ["npm", "yarn", "pnpm", "brew", "sudo"];
  const isCLI = ["bash", "shell", "sh"].includes(language) || cliKeywords.some(cmd => cleanText.includes(cmd));
  if (isCLI || title) {
    return `<div class="terminal-block"><div class="terminal-header"><div class="terminal-left"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span><span class="title">${title ? escapeHtml(title) : "Terminal"}</span></div><button class="copy-btn" data-code="${encoded}">${copyIcon}</button></div><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
  }
  return `<div class="code-block"><button class="copy-btn" data-code="${encoded}">${copyIcon}</button><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
};

const articleImageRenderer = new marked.Renderer();
articleImageRenderer.code = articleRenderer.code;
articleImageRenderer.image = renderLayoutImage;

const parseYoutubePreview = (md: string) => {
  if (!md) return "";
  return md.replace(
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g,
    (_match, _url, id) =>
      `<div style="position:relative;width:100%;padding-bottom:56.25%;margin-top:16px;margin-bottom:16px;"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:8px;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
  );
};

export function RichTextPreview({ content, withImageLayout = false }: { content?: string; withImageLayout?: boolean }) {
  useEffect(() => {
    const handleCopy = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest(".copy-btn") : null;
      if (!target) return;
      const code = decodeURIComponent(target.getAttribute("data-code") ?? "");
      navigator.clipboard.writeText(code);
      target.innerHTML = "✅";
      setTimeout(() => { target.innerHTML = copyIcon; }, 1000);
    };
    document.addEventListener("click", handleCopy);
    return () => document.removeEventListener("click", handleCopy);
  }, []);

  if (!content) return <p className="text-sm text-neutral3 italic">Konten rich text...</p>;
  const html = marked.parse(parseYoutubePreview(content), {
    renderer: withImageLayout ? articleImageRenderer : articleRenderer,
    breaks: true,
    gfm: true,
  }) as string;
  return (
    <div
      className="markdown-preview prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
