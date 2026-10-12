"use client";

import { useEffect, useState } from "react";
import type { ArticleBlock, ArticleEditor } from "./schema";

const WORDS_PER_MINUTE = 200;
const ACTIVE_HEADING_LINE = 128;
const WORD_PATTERN = /[0-9A-Za-zÀ-ɏ]/;

const HEADING_INDENT: Record<number, string> = {
  1: "pl-3",
  2: "pl-6",
  3: "pl-9",
};

interface OutlineHeading {
  id: string;
  level: number;
  text: string;
}

interface DocumentSummary {
  headings: OutlineHeading[];
  wordCount: number;
}

const EMPTY_SUMMARY: DocumentSummary = { headings: [], wordCount: 0 };

function collectHeadings(blocks: ArticleBlock[], headings: OutlineHeading[] = []): OutlineHeading[] {
  for (const block of blocks) {
    if (block.type === "heading" && block.props.level <= 3) {
      const text = block.content
        .map((item) =>
          item.type === "link" ? item.content.map((styled) => styled.text).join("") : item.text,
        )
        .join("")
        .trim();
      if (text) headings.push({ id: block.id, level: block.props.level, text });
    }
    collectHeadings(block.children, headings);
  }
  return headings;
}

function countWords(editor: ArticleEditor): number {
  const { doc } = editor.prosemirrorState;
  return doc
    .textBetween(0, doc.content.size, " ", " ")
    .split(/\s+/)
    .filter((token) => WORD_PATTERN.test(token)).length;
}

function isSameSummary(summary: DocumentSummary, next: DocumentSummary): boolean {
  return (
    summary.wordCount === next.wordCount &&
    summary.headings.length === next.headings.length &&
    summary.headings.every(
      (heading, index) =>
        heading.id === next.headings[index].id &&
        heading.level === next.headings[index].level &&
        heading.text === next.headings[index].text,
    )
  );
}

function useDocumentSummary(editor: ArticleEditor | null): DocumentSummary {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);

  useEffect(() => {
    if (!editor) {
      setSummary(EMPTY_SUMMARY);
      return;
    }
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = { headings: collectHeadings(editor.document), wordCount: countWords(editor) };
        setSummary((previous) => (isSameSummary(previous, next) ? previous : next));
      });
    };
    update();
    const unsubscribe = editor.onChange(update);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, [editor]);

  return summary;
}

function findBlockElement(editor: ArticleEditor, id: string): HTMLElement | null {
  return (
    editor.domElement?.querySelector<HTMLElement>(`.bn-block-outer[data-id="${CSS.escape(id)}"]`) ??
    null
  );
}

function useActiveHeading(editor: ArticleEditor | null, headings: OutlineHeading[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!editor || headings.length === 0) {
      setActiveId(null);
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const viewportHeight = window.innerHeight;
      const isAtBottom =
        window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 2;
      let current: string | null = null;
      for (const heading of headings) {
        const top = findBlockElement(editor, heading.id)?.getBoundingClientRect().top;
        if (top === undefined) continue;
        if (top <= ACTIVE_HEADING_LINE || (isAtBottom && top < viewportHeight)) {
          current = heading.id;
        } else if (current === null && top < viewportHeight) {
          current = heading.id;
          break;
        } else {
          break;
        }
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [editor, headings]);

  return activeId;
}

interface ArticleOutlineProps {
  editor: ArticleEditor | null;
  isSaved: boolean;
  onHeadingSelect?: () => void;
}

export default function ArticleOutline({ editor, isSaved, onHeadingSelect }: ArticleOutlineProps) {
  const { headings, wordCount } = useDocumentSummary(editor);
  const activeId = useActiveHeading(editor, headings);
  const readingMinutes = wordCount === 0 ? 0 : Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));

  const goToHeading = (id: string) => {
    if (!editor?.getBlock(id)) return;
    editor.setTextCursorPosition(id, "end");
    editor.focus();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    findBlockElement(editor, id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    onHeadingSelect?.();
  };

  return (
    <div>
      <nav aria-label="Outline artikel">
        <p className="pb-2 text-xs font-semibold uppercase tracking-wide text-neutral3">
          Outline
        </p>
        {headings.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-neutral3">Belum ada heading.</p>
        ) : (
          <ul className="border-l-2 border-slate-300 text-sm">
            {headings.map((heading) => {
              const isActive = heading.id === activeId;
              return (
                <li key={heading.id}>
                  <button
                    type="button"
                    onClick={() => goToHeading(heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`-ml-0.5 block w-full border-l-2 py-1.5 pr-1 text-left leading-snug transition-colors ${HEADING_INDENT[heading.level] ?? "pl-3"} ${
                      isActive
                        ? "border-primary1 font-medium text-primary1"
                        : "border-transparent text-neutral3 hover:text-neutral1"
                    }`}
                  >
                    <span className="line-clamp-2 break-words">{heading.text}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <dl className="mt-6 space-y-2 border-t border-slate-300 pt-4 text-[13px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-neutral3">Jumlah kata</dt>
          <dd className="tabular-nums text-neutral1">{wordCount.toLocaleString("id-ID")}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-neutral3">Waktu baca</dt>
          <dd className="tabular-nums text-neutral1">{readingMinutes} menit</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-neutral3">Status</dt>
          <dd className={isSaved ? "text-neutral1" : "font-medium text-yellow1"}>
            {isSaved ? "Tersimpan" : "Belum disimpan"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
