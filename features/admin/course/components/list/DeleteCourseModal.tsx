import { danger, field, label, secondary } from "../styles";
import { CourseDialog } from "./CourseDialog";

interface DeleteCourseModalProps {
  isOpen: boolean;
  courseTitle: string;
  confirmText: string;
  onConfirmTextChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

// Hapus hanya aktif bila teks yang diketik sama persis dengan judul kursus.
export function DeleteCourseModal({ isOpen, courseTitle, confirmText, onConfirmTextChange, onClose, onConfirm }: DeleteCourseModalProps) {
  if (!isOpen) return null;
  return (
    <CourseDialog title="Hapus Kursus" onClose={onClose}>
      <p className="mb-4 break-words !text-sm text-text">Ketik <strong>{courseTitle}</strong> untuk mengonfirmasi penghapusan.</p>
      <label className={label} htmlFor="confirmCourseDelete">Judul kursus</label>
      <input className={field} id="confirmCourseDelete" name="confirmCourseDelete" autoComplete="off"
        value={confirmText} onChange={event => onConfirmTextChange(event.target.value)} />
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button className={secondary} onClick={onClose}>Batal</button>
        <button className={danger} disabled={!courseTitle || courseTitle !== confirmText} onClick={onConfirm}>Hapus Kursus</button>
      </div>
    </CourseDialog>
  );
}
