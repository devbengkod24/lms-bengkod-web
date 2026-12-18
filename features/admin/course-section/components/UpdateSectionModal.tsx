import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionDialog } from "./SectionDialog";

export function UpdateSectionModal({ page }: { page: SectionPageState }) {
  if (!page.isModalOpenUpdate) return null;
  return (
    <SectionDialog title="Edit bab" close={page.handleCloseUpdateModal} submit={page.handleUpdateSection}
      value={page.titleSection} onChange={page.setTitleSection} />
  );
}
