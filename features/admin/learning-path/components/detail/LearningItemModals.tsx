import { Confirmation } from "../list/ArchiveLearningPathModal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteLearningItemModal({ isOpen, ...props }: Props) {
  return isOpen && (
    <Confirmation {...props} title="Hapus Kursus dari Learning Path" action="Hapus" danger>
      Hapus kursus ini dari alur belajar?
    </Confirmation>
  );
}

export function SortLearningItemsModal({ isOpen, ...props }: Props) {
  return isOpen && (
    <Confirmation {...props} title="Ubah Urutan Kursus" action="Simpan Urutan">
      Simpan urutan baru kursus di learning path ini?
    </Confirmation>
  );
}
