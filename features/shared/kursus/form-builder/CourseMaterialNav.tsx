"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import TypeIcon from "@/features/shared/kursus/section/TypeIcon";
import { findMaterialPath, type MaterialNode, type MaterialState } from "./course-material";

interface CourseMaterialNavProps {
  state: MaterialState;
  activeKey: string;
  onRetry: () => void;
  onNavigate?: () => void;
  action?: ReactNode;
}

interface MaterialItemProps {
  node: MaterialNode;
  activeKey: string;
  onNavigate?: () => void;
}

const rowClass = "flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-sm leading-snug";

const hoverClass = "transition-colors hover:bg-slate-200";

function MaterialItem({ node, activeKey, onNavigate }: MaterialItemProps) {
  const isActive = node.key === activeKey;
  const content = (
    <>
      <div className="mt-0.5 flex-shrink-0">
        <TypeIcon type={node.type} size="xs" />
      </div>
      <span className="min-w-0 flex-1 break-words">{node.title}</span>
    </>
  );

  return (
    <li>
      {isActive || !node.href ? (
        <div
          aria-current={isActive ? "page" : undefined}
          className={`${rowClass} ${isActive ? "bg-primary5/70 font-medium text-primary1" : "text-neutral3"}`}
        >
          {content}
        </div>
      ) : (
        <Link
          href={node.href}
          prefetch={false}
          onClick={onNavigate}
          className={`${rowClass} ${hoverClass} text-neutral2 hover:text-neutral1`}
        >
          {content}
        </Link>
      )}
      {node.children.length > 0 && (
        <ul className="ml-6">
          {node.children.map((child) => (
            <MaterialItem
              key={child.key}
              node={child}
              activeKey={activeKey}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function MaterialSection({
  node,
  activeKey,
  onNavigate,
  isExpanded,
  onToggle,
}: MaterialItemProps & { isExpanded: boolean; onToggle: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className={`flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-[15px] font-semibold leading-snug text-neutral1 ${hoverClass}`}
      >
        <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center text-neutral3">
          <svg
            viewBox="0 0 7 12"
            fill="none"
            className={`h-3 w-3 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
          >
            <path
              d="M1 1L6 6L1 11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="min-w-0 flex-1 break-words">{node.title}</span>
      </button>
      {isExpanded &&
        (node.children.length > 0 ? (
          <ul className="mb-1 ml-6">
            {node.children.map((child) => (
              <MaterialItem
                key={child.key}
                node={child}
                activeKey={activeKey}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        ) : (
          <p className="mb-1 ml-6 px-2 py-1.5 text-[13px] text-neutral3">Belum ada subbab.</p>
        ))}
    </li>
  );
}

export default function CourseMaterialNav({
  state,
  activeKey,
  onRetry,
  onNavigate,
  action,
}: CourseMaterialNavProps) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const nodes = state.status === "ready" ? state.nodes : [];
  const activeSectionKey = findMaterialPath(nodes, activeKey)[0]?.key;

  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;
    const isVisible =
      active.offsetTop >= list.scrollTop &&
      active.offsetTop + active.offsetHeight <= list.scrollTop + list.clientHeight;
    if (!isVisible) list.scrollTop = active.offsetTop - list.clientHeight / 3;
  }, [state.status]);

  return (
    <nav aria-label="Materi kursus" className="flex max-h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-2 pb-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral3">
          Materi kursus
        </p>
        {action}
      </div>
      <div ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto pb-2">
        {state.status === "loading" && (
          <div className="space-y-3 px-2 pt-1">
            {[80, 64, 72, 56, 68].map((width) => (
              <div
                key={width}
                className="h-3.5 animate-pulse rounded bg-slate-200"
                style={{ width: `${width}%` }}
              />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div className="px-2 pt-1">
            <p className="text-[13px] text-neutral3">{state.message}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-1 text-[13px] font-medium text-primary1 hover:underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {state.status === "ready" && nodes.length === 0 && (
          <p className="px-2 pt-1 text-[13px] text-neutral3">Belum ada materi.</p>
        )}

        {nodes.length > 0 && (
          <ul className="space-y-0.5">
            {nodes.map((node) =>
              node.href ? (
                <MaterialItem
                  key={node.key}
                  node={node}
                  activeKey={activeKey}
                  onNavigate={onNavigate}
                />
              ) : (
                <MaterialSection
                  key={node.key}
                  node={node}
                  activeKey={activeKey}
                  onNavigate={onNavigate}
                  isExpanded={toggled[node.key] ?? node.key === activeSectionKey}
                  onToggle={() =>
                    setToggled((previous) => ({
                      ...previous,
                      [node.key]: !(previous[node.key] ?? node.key === activeSectionKey),
                    }))
                  }
                />
              ),
            )}
          </ul>
        )}
      </div>
    </nav>
  );
}
