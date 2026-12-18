import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionDialog } from "./SectionDialog";

export function DeleteSectionModal({ page }: { page: SectionPageState }) {
  if (!page.isModalOpenDelete) return null;
  const subs = page.sections.flatMap(section => section.subSections);
  const target = page.deleteType === "article"
    ? subs.find(sub => sub.id === page.deleteParentId)?.items.find(item => item.id === page.deleteId)?.title
    : (page.deleteParentId === null ? page.sections : subs).find(row => row.id === page.deleteId)?.name;
  return (
    <SectionDialog title="Hapus dari silabus?" destructive close={page.handleCloseDeleteModal} submit={page.handleDelete}>
      <p className="break-words !text-sm">“{target}” beserta isinya akan dihapus. Tindakan ini tidak bisa dibatalkan.</p>
    </SectionDialog>
  );
}
