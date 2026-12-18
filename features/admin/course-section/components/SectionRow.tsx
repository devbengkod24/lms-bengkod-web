import { type DraggableProvided } from "@hello-pangea/dnd";
import type { Section } from "../types";
import { sectionEditorUrl } from "../utils/sectionRoutes";
import { RiCheckboxLine, RiFileListLine } from "@remixicon/react";
import { badge, DragHandle, ExpandButton, RowActions } from "./SectionIcons";
import type { SectionPageState } from "../hooks/useSectionPage";

interface SectionRowProps {
  page: SectionPageState;
  section: Section;
  providedDraggable: DraggableProvided;
}

export function SectionRow({ page, section, providedDraggable }: SectionRowProps) {
  const { id, name, is_published: published } = section;
  const number = page.summary.numbers.get(id);
  const expanded = Boolean(page.expandedSections[id]);
  const quiz = section.type?.toUpperCase() === "QUIZ";
  const kind = quiz ? (page.finalQuizSectionId === id ? "Kuis akhir" : "Kuis") : "Tugas akhir";
  const Icon = quiz ? RiCheckboxLine : RiFileListLine;
  const visibility = published ? "Sembunyikan" : "Publikasikan";

  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-xl px-3 py-2.5 sm:pr-4 ${expanded || !number ? "bg-slate-50" : ""} ${expanded ? "rounded-b-none border-b border-line" : ""}`}>
      <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:basis-full">
        <DragHandle provided={providedDraggable} name={name} />
        {number ? (
          <ExpandButton name={name} expanded={expanded} toggle={() => page.handleToggleSection(id)} />
        ) : (
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy50 text-navy800"><Icon size={16} aria-hidden /></span>
        )}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={`${badge} ${expanded || !number ? "bg-navy50 text-navy800" : "bg-slate-100 text-text"}`}>
            {number ? `Bab ${number}` : kind}
          </span>
          <h2 className="max-w-full break-words !text-sm font-bold">{name}</h2>
          {number && <span className="text-xs text-muted-foreground">{section.subSections.length} materi</span>}
        </div>
      </div>
      <button type="button" onClick={() => page.handleToggleVisibility(id)} aria-pressed={published}
        title={visibility} aria-label={`${published ? "Terbit" : "Draf"}. ${visibility} ${name}`}
        className={`${badge} min-h-8 cursor-pointer gap-1 border hover:border-navy700 focus-visible:ring-2 focus-visible:ring-navy700 max-sm:min-h-11 ${published ? "border-line bg-white text-success" : "border-amber-200 bg-amber-50 text-warning"}`}>
        <span aria-hidden>●</span>{published ? "Terbit" : "Draf"}
      </button>
      <RowActions name={name} addLabel="Tambah materi" onAdd={number ? () => page.handleOpenModalSubSection(id) : undefined}
        onEdit={() => {
          if (number) page.handleOpenUpdateModal(id, name);
          else window.location.href = sectionEditorUrl(window.location.pathname, section, section.type.toLowerCase());
        }}
        onDelete={() => page.handleOpenDeleteModal(id, "section")} />
    </div>
  );
}
