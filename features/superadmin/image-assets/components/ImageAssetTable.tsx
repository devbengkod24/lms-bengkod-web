import { useState } from "react";
import Link from "next/link";
import {
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiFileCopyLine,
  RiImageLine,
  RiRefreshLine,
} from "@remixicon/react";
import { toast } from "react-toastify";
import type { ImageAssetItem } from "../types";

interface Props {
  images: ImageAssetItem[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  basePath: string;
  onRetry: () => void;
  onPreview: (item: ImageAssetItem) => void;
  onDelete: (item: ImageAssetItem) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

function AssetThumb({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return <RiImageLine size={18} aria-hidden />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={title}
      onError={() => setFailed(true)}
      className="size-full object-cover"
    />
  );
}

export function ImageAssetTable({
  images,
  isLoading,
  error,
  offset,
  basePath,
  onRetry,
  onPreview,
  onDelete,
}: Props) {
  const handleCopy = (url: string) => {
    navigator.clipboard?.writeText(url);
    toast.success("URL CDN berhasil disalin");
  };

  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Aset Gambar" className="w-full min-w-[780px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-semibold text-text">
          <tr className="h-10">
            <th scope="col" className="w-12 px-4 text-center font-semibold">No</th>
            <th scope="col" className="w-20 px-4 font-semibold">Gambar</th>
            <th scope="col" className="w-[26%] px-4 font-semibold">Detail file</th>
            <th scope="col" className="px-4 font-semibold">URL CDN</th>
            <th scope="col" className="w-40 px-4 pr-5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={5} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data aset gambar...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={5} className="px-5 py-14 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center gap-2.5 text-danger">
                  <RiErrorWarningLine size={24} aria-hidden />
                  <p className="!text-sm font-medium text-ink">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-lineStrong bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-navy50"
                  >
                    <RiRefreshLine size={15} aria-hidden /> Coba Lagi
                  </button>
                </div>
              </td>
            </tr>
          ) : images.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada aset gambar tersedia.</span>
              </td>
            </tr>
          ) : (
            images.map((item, index) => (
              <tr key={item.id} className="h-[64px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center text-[13px] tabular-nums text-muted-foreground">
                  {offset + index + 1}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onPreview(item)}
                    aria-label={`Preview ${item.title}`}
                    className="inline-grid h-9 w-14 place-items-center overflow-hidden rounded-lg border border-line bg-slate-50/70 text-navy800 transition-colors hover:border-navy700"
                  >
                    <AssetThumb url={item.fullUrl} title={item.title} />
                  </button>
                </td>
                <th scope="row" className="px-4 py-3 font-normal">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]">
                      {item.title}
                    </div>
                    {item.file && (
                      <div className="mt-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                        {item.file}
                      </div>
                    )}
                  </div>
                </th>
                <td className="max-w-[360px] px-4 py-3 text-[13px] text-ink [overflow-wrap:anywhere]">
                  {item.fullUrl || "—"}
                </td>
                <td className="px-4 py-3 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={`Salin URL ${item.title}`}
                      onClick={() => handleCopy(item.fullUrl)}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiFileCopyLine size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Lihat gambar ${item.title}`}
                      onClick={() => onPreview(item)}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEyeLine size={16} aria-hidden />
                    </button>
                    <Link
                      href={{
                        pathname: `${basePath}/tambah`,
                        query: { idImage: item.id, status: "edit" },
                      }}
                      aria-label={`Edit gambar ${item.title}`}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEditLine size={16} aria-hidden />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Hapus gambar ${item.title}`}
                      onClick={() => onDelete(item)}
                      className={`${iconBtn} border-line text-danger hover:border-red-200 hover:bg-red-50`}
                    >
                      <RiDeleteBinLine size={16} aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
