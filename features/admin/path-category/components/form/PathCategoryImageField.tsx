import { useRef, type ChangeEvent } from "react";
import { RiDeleteBinLine, RiImageAddLine } from "@remixicon/react";
import { ImageThumbnail } from "../../../shared/ImageThumbnail";
import type { PathCategoryImage } from "../../hooks/usePathCategoryImage";
import { IMAGE_TYPES } from "../../utils/pathCategoryImage";

const button =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-white px-4 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 disabled:cursor-not-allowed disabled:opacity-60";
const secondary = `${button} border-lineStrong text-text hover:bg-navy50`;

const note = (text: string) => (
  <p className="px-4 text-center !text-[13px] leading-5 text-muted-foreground">{text}</p>
);

export function PathCategoryImageField({ image, disabled }: { image: PathCategoryImage; disabled: boolean }) {
  const { change, error, savedUrl, previewUrl, pick, remove, undo } = image;
  const input = useRef<HTMLInputElement>(null);
  const pickButton = useRef<HTMLButtonElement>(null);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) pick(file);
  };

  // Tombol yang ditekan hilang setelah aksi, jadi fokus dipindah supaya tidak lepas ke body.
  const runAndRefocus = (action: () => void) => {
    action();
    pickButton.current?.focus();
  };

  const failedText = change.type === "replace"
    ? "File ini tidak bisa ditampilkan. Pilih gambar lain."
    : "Gambar tersimpan gagal dimuat.";

  return (
    <div role="group" aria-labelledby="image-label">
      <p id="image-label" className="mb-2 !text-sm font-medium text-text">Gambar kategori</p>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative grid aspect-video w-full max-w-64 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-navy50">
          {previewUrl
            ? <ImageThumbnail key={previewUrl} src={previewUrl} alt="Pratinjau gambar kategori" fallback={note(failedText)} />
            : note(change.type === "remove" ? "Tanpa gambar" : "Belum ada gambar")}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-3">
          <p id="image-help" className="!text-[13px] leading-5 text-muted-foreground">
            Opsional. JPG, PNG, atau WebP, maksimal 2 MB. Tampil dengan rasio 16:9, bagian tepi bisa terpotong.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <input ref={input} type="file" accept={IMAGE_TYPES.join(",")} onChange={handleFile} hidden />
            <button ref={pickButton} type="button" disabled={disabled} aria-describedby="image-help"
              onClick={() => input.current?.click()} className={secondary}>
              <RiImageAddLine size={16} aria-hidden />
              {previewUrl ? "Ganti gambar" : "Pilih gambar"}
            </button>
            {change.type !== "keep" && (
              <button type="button" disabled={disabled} onClick={() => runAndRefocus(undo)} className={secondary}>
                {change.type === "remove" ? "Batal hapus gambar" : "Batalkan pilihan"}
              </button>
            )}
            {change.type === "keep" && savedUrl && (
              <button type="button" disabled={disabled} onClick={() => runAndRefocus(remove)}
                className={`${button} border-red-200 text-danger hover:bg-red-50`}>
                <RiDeleteBinLine size={16} aria-hidden />
                Hapus gambar
              </button>
            )}
          </div>
          <p role="status" className="!text-[13px] leading-5 text-text [overflow-wrap:anywhere] empty:hidden">
            {change.type === "replace" && `Terpilih: ${change.file.name}. Belum disimpan.`}
            {change.type === "remove" && "Gambar dihapus setelah perubahan disimpan. Kategori tetap ada."}
          </p>
          {error && <p role="alert" className="!text-[13px] leading-5 text-danger">{error}</p>}
        </div>
      </div>
    </div>
  );
}
