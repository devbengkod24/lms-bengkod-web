import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import Modal from "@/features/shared/components/Modal";
import type { SectionPageState } from "../hooks/useSectionPage";

interface UpdateSectionModalProps {
  page: SectionPageState;
}

export function UpdateSectionModal({ page }: UpdateSectionModalProps) {
  const { titleSection, setTitleSection, isModalOpenUpdate, handleCloseUpdateModal, handleUpdateSection } = page;

  return (
    <Modal
      title="Edit"
      isOpen={isModalOpenUpdate}
      onClose={handleCloseUpdateModal}
    >
      <div className="mt-4">
        <Input
          label="Judul"
          type="text"
          name="name"
          placeholder="Masukkan Judul"
          value={titleSection}
          required
          onChange={(e) => setTitleSection(e.target.value)}
        />
        <Button
          text="Simpan"
          className="w-full mt-4"
          onClick={handleUpdateSection}
        />
      </div>
    </Modal>
  );
}
