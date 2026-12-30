import { RiFileTextLine } from "@remixicon/react";
import { MaterialBadge } from "./MaterialBadge";
import { type DraggableProvided } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import { isLeafType } from "../utils/sectionMapping";
import { subSectionEditorUrl } from "../utils/sectionRoutes";
import { realSubSectionId } from "../utils/sectionStorage";
import { ExpandButton, DragHandle, RowActions } from "./SectionIcons";
import type { SectionPageState } from "../hooks/useSectionPage";

interface SubSectionRowProps {
  number: string;
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  subKey: string;
  provided3: DraggableProvided;
}

export function SubSectionRow({ number, page, section, subSection, subKey, provided3 }: SubSectionRowProps) {
  const { id, name, category, items } = subSection;
  const leaf = isLeafType(category);
  return (
    <div className="flex flex-wrap items-center gap-2 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:basis-full">
        <DragHandle provided={provided3} name={name} onMove={step => page.moveToNeighbor("SUBSECTION", id, step)} />
        {!leaf && items.length > 0 ? (
          <ExpandButton name={name} expanded={Boolean(page.expandedSubSections[subKey])}
            toggle={() => page.handleToggleSubSection(subKey)} />
        ) : <span className="w-8 shrink-0 max-sm:hidden" />}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <RiFileTextLine aria-hidden size={18} className="text-navy800" />
          <span className="text-xs font-semibold text-muted-foreground">{number}</span>
          <span className="max-w-full break-words font-medium">{name}</span>
          <MaterialBadge type={category} />
          {items.length > 0 && <span className="text-xs text-muted-foreground">{items.length} subtopik</span>}
        </div>
      </div>
      <RowActions name={name} addLabel="Tambah subtopik"
        onAdd={leaf ? undefined : () => page.handleOpenModalSubSubSection(id, section.id)}
        onEdit={() => {
          window.location.href = subSectionEditorUrl(window.location.pathname, section, subSection, realSubSectionId(id));
        }}
        onDelete={() => page.handleOpenDeleteModal(id, "section", section.id)} />
    </div>
  );
}
