"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  autoUpdate,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
} from "@floating-ui/react";
import { useIsomorphicEffect } from "@mantine/hooks";
import { menuMiddleware } from "./article-editor/floating";

export type WorkspaceLayout = "wide" | "medium" | "narrow";

const NAVIGATION_WIDTH = 300;
const OUTLINE_WIDTH = 260;
const COLUMN_GAP = 24;
const MIN_EDITOR_WIDTH = 600;
const MEDIUM_MIN_WIDTH = NAVIGATION_WIDTH + COLUMN_GAP + MIN_EDITOR_WIDTH;
const WIDE_MIN_WIDTH = MEDIUM_MIN_WIDTH + COLUMN_GAP + OUTLINE_WIDTH;

const popoverMiddleware = menuMiddleware(4);

const panelClass = "sticky top-[88px] flex max-h-[calc(100vh-112px)] flex-shrink-0 flex-col";

const paperClass =
  "article-paper mx-auto w-full max-w-[820px] rounded-xl border border-slate-200 bg-white px-5 py-6 shadow-md sm:px-12 sm:py-10";

const ghostButtonClass =
  "flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-neutral3 transition-colors hover:bg-neutral5 hover:text-primary1";

function layoutForWidth(width: number): WorkspaceLayout {
  if (width >= WIDE_MIN_WIDTH) return "wide";
  if (width >= MEDIUM_MIN_WIDTH) return "medium";
  return "narrow";
}

export function useWorkspaceLayout() {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<WorkspaceLayout | null>(null);

  useIsomorphicEffect(() => {
    const element = ref.current;
    if (!element) return;
    setLayout(layoutForWidth(element.clientWidth));
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setLayout(layoutForWidth(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, layout };
}

interface ArticleWorkspaceProps {
  layout: WorkspaceLayout | null;
  navigation: ReactNode;
  outline: ReactNode;
  children: ReactNode;
}

export default function ArticleWorkspace({
  layout,
  navigation,
  outline,
  children,
}: ArticleWorkspaceProps) {
  return (
    <div className="flex items-start gap-6">
      {(layout === "wide" || layout === "medium") && (
        <aside className={panelClass} style={{ width: NAVIGATION_WIDTH }}>
          {navigation}
        </aside>
      )}
      <div className="min-w-0 flex-1">
        <div className={paperClass}>{children}</div>
      </div>
      {layout === "wide" && (
        <aside className={`${panelClass} overflow-y-auto`} style={{ width: OUTLINE_WIDTH }}>
          {outline}
        </aside>
      )}
    </div>
  );
}

export function MaterialDrawerButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${ghostButtonClass} -ml-2.5`}>
      Materi
    </button>
  );
}

interface MaterialDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function MaterialDrawer({ isOpen, onClose, children }: MaterialDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Materi kursus"
        className="absolute inset-y-0 left-0 flex w-[320px] max-w-[85vw] flex-col border-r border-neutral4 bg-white px-3 pb-4 pt-5"
      >
        {children}
      </div>
    </div>
  );
}

export function OutlinePopover({ children }: { children: (close: () => void) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    strategy: "fixed",
    placement: "bottom-end",
    middleware: popoverMiddleware,
    whileElementsMounted: autoUpdate,
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
  ]);

  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        aria-expanded={isOpen}
        className={ghostButtonClass}
        {...getReferenceProps()}
      >
        Outline
        <svg
          className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          className="z-[60] w-64 overflow-y-auto rounded-[12px] border border-[#e2e8f0] bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
          {...getFloatingProps()}
        >
          {children(() => setIsOpen(false))}
        </div>
      )}
    </>
  );
}
