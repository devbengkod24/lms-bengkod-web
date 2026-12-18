import { primary, secondary } from "../styles";
import { CourseDialog } from "./CourseDialog";

export function MobileWarningModal({ isOpen, onCancel, onProceed }: { isOpen: boolean; onCancel: () => void; onProceed: () => void }) {
  if (!isOpen) return null;
  return (
    <CourseDialog title="Buka di Layar Lebih Besar" onClose={onCancel}>
      <p className="mb-4 !text-sm text-text">Mengelola konten kursus lebih nyaman di layar besar. Tetap lanjut di sini?</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button className={secondary} onClick={onCancel}>Batal</button>
        <button className={primary} onClick={onProceed}>Lanjutkan Saja</button>
      </div>
    </CourseDialog>
  );
}
