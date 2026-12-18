import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import Modal from "@/features/shared/components/Modal";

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
  return (
    <Modal
      title="Hapus Kursus"
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="mt-4">
        <p className="mb-4 text-sm text-slate-600">
          Konfirmasi hapus kursus dengan menginputkan teks berikut:{" "}
          <b className="text-slate-900">{courseTitle}</b>
        </p>
        <Input
          label=""
          type="text"
          name="confirmCourseDelete"
          placeholder="Masukkan Judul Kursus"
          required
          onChange={(e) => onConfirmTextChange(e.target.value)}
        />
        <div className="mt-4">
          {courseTitle !== confirmText ? (
            <Button
              text="Hapus Kursus"
              className="w-full hover:bg-white"
              theme="tertiary"
              disabled
            />
          ) : (
            <Button
              text="Hapus Kursus"
              className="w-full"
              onClick={onConfirm}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}
