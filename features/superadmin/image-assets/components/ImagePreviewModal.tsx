import { toast } from "react-toastify";
import { RiFileCopyLine } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";
import type { ImageAssetItem } from "../types";

interface Props {
  item: ImageAssetItem | null;
  onClose: () => void;
}

export function ImagePreviewModal({ item, onClose }: Props) {
  return (
    <Modal isOpen={!!item} onClose={onClose} title={item?.title || "Preview Gambar"}>
      {item && (
        <div className="space-y-4 pt-4 text-sm">
          <div className="overflow-hidden rounded-xl border border-line bg-slate-50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.fullUrl}
              alt={item.title}
              className="mx-auto max-h-[300px] w-auto rounded-lg object-contain"
            />
          </div>

          {item.description && (
            <div>
              <p className="!text-xs font-semibold text-ink">Deskripsi</p>
              <p className="mt-0.5 !text-[13px] text-muted-foreground">{item.description}</p>
            </div>
          )}

          <div>
            <p className="!text-xs font-semibold text-ink">URL CDN</p>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-line bg-slate-50 px-3 py-2">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-text">
                {item.fullUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(item.fullUrl);
                  toast.success("URL CDN berhasil disalin");
                }}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-lineStrong bg-white px-2.5 text-xs font-medium text-ink hover:bg-navy50"
              >
                <RiFileCopyLine size={13} aria-hidden /> Salin
              </button>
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
