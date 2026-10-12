"use client";
import { useEffect, useState } from "react";
import Latex from "react-latex-next";
import "katex/dist/katex.min.css";
import { sanitizeHtml } from "@/app/lib/sanitizeHtml";

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer = ({ content }: MarkdownRendererProps) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  if (!content || !content.trim()) {
    return null;
  }

  const hasHtml = /<[a-z][\s\S]*>/i.test(content);

  if (hasHtml) {
    return <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }} />;
  }

  return <Latex>{content}</Latex>;
};

export default MarkdownRenderer;