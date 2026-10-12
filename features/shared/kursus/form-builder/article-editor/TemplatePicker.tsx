"use client";

import { useEffect, useRef, useState } from "react";
import { autoUpdate, useFloating } from "@floating-ui/react";
import { toast } from "react-toastify";
import { getListTemplates as getAdminTemplates } from "@/app/api/admin/template-builder";
import { getListTemplates as getAssistantTemplates } from "@/app/api/assistant/template-builder";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { Template } from "../ToolboxSidebar";
import { menuMiddleware } from "./floating";

const dropdownMiddleware = menuMiddleware(4);

function extractTemplates(response: unknown): Template[] {
  if (Array.isArray(response)) return response as Template[];
  if (
    response !== null &&
    typeof response === "object" &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as Template[];
  }
  return [];
}

interface TemplatePickerProps {
  isAdmin: boolean;
  onBeforeOpen: () => void;
  onPick: (template: Template) => void;
}

export default function TemplatePicker({
  isAdmin,
  onBeforeOpen,
  onPick,
}: TemplatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { refs, floatingStyles } = useFloating({
    open: isOpen,
    strategy: "fixed",
    placement: "bottom-end",
    middleware: dropdownMiddleware,
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || templates !== null) return;
    let cancelled = false;
    const listTemplates = isAdmin ? getAdminTemplates : getAssistantTemplates;
    listTemplates("type=ARTICLE")
      .then((response: unknown) => {
        if (!cancelled) setTemplates(extractTemplates(response));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        toast.error(getApiErrorMessage(error, "Gagal memuat template"));
        setIsOpen(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, templates, isAdmin]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={refs.setReference}
        type="button"
        onMouseDown={onBeforeOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-neutral3 transition-colors hover:bg-neutral5 hover:text-primary1"
        aria-expanded={isOpen}
      >
        Gunakan template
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
          className="z-[60] flex w-80 flex-col overflow-hidden rounded-[12px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
        >
          {templates === null ? (
            <p className="px-4 py-3 text-xs text-neutral3">Memuat template...</p>
          ) : templates.length === 0 ? (
            <p className="px-4 py-3 text-xs text-neutral3">
              Belum ada template artikel.
            </p>
          ) : (
            <ul className="max-h-72 min-h-0 overflow-y-auto py-1">
              {templates.map((template) => (
                <li key={template.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onPick(template);
                    }}
                    className="w-full px-4 py-2 text-left transition-colors hover:bg-neutral5"
                  >
                    <span className="block truncate text-sm font-medium text-neutral1">
                      {template.title}
                    </span>
                    {template.description && (
                      <span className="mt-0.5 block truncate text-xs text-neutral3">
                        {template.description}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
