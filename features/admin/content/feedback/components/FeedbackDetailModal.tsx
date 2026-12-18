import Modal from "@/features/shared/components/Modal";
import type { FeedbackItem } from "../types";
import { FeedbackStars } from "./FeedbackStars";

interface Props {
  item: FeedbackItem | null;
  onClose: () => void;
}

export function FeedbackDetailModal({ item, onClose }: Props) {
  return (
    <Modal isOpen={!!item} onClose={onClose} title="Detail Feedback Mahasiswa">
      {item && (
        <div className="space-y-4 pt-4 text-sm">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Mahasiswa</p>
              <p className="mt-0.5 font-semibold text-ink">{item.studentName}</p>
              {item.studentNim && (
                <p className="font-mono text-xs text-muted-foreground">{item.studentNim}</p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kursus</p>
              <p className="mt-0.5 font-semibold text-ink">{item.courseTitle}</p>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-ink">Rating</p>
            <div className="flex items-center gap-2">
              <FeedbackStars rating={item.rating} size={18} />
              <span className="text-xs font-semibold text-muted-foreground">
                ({item.rating} / 5)
              </span>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-ink">Komentar</p>
            <div className="rounded-xl border border-line bg-white p-3.5 text-sm leading-relaxed text-text">
              {item.comment || "Tidak ada komentar."}
            </div>
          </div>

          <div className="flex justify-end border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white hover:bg-navy700"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
