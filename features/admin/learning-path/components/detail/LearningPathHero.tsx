"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiEditLine, RiVideoLine } from "@remixicon/react";
import type { LearningPathInfo } from "../../types";
import { useLearningPathActions } from "../../hooks/useLearningPathActions";
import { ArchiveLearningPathModal } from "../list/ArchiveLearningPathModal";
import { badge, outline } from "../StatePanel";
import { ImageThumbnail } from "../../../shared/ImageThumbnail";

interface Props {
  info: LearningPathInfo;
  itemCount: number | null;
  moduleCount: number | null;
  id: number;
  listUrl: string;
  onTrailer: () => void;
}

export function LearningPathHero({ info, itemCount, moduleCount, id, listUrl, onTrailer }: Props) {
  const router = useRouter();
  const { archive } = useLearningPathActions(async () => router.push(listUrl));
  return (
    <header className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex flex-col-reverse items-center gap-5 bg-slate-50 p-6 sm:flex-row">
        <div className="min-w-0 flex-1 break-words max-sm:w-full">
          {info.path_category?.name && <span className={badge}>{info.path_category.name}</span>}
          <h1 className="mt-2 !text-2xl font-bold leading-8">{info.name}</h1>
          {info.short_description && <p className="mt-2 max-w-2xl !text-sm leading-5 text-muted-foreground">{info.short_description}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className={outline} href={`${id}/edit`}><RiEditLine size={16} aria-hidden />Edit Learning Path</Link>
            {info.url_trailer && <button className={outline} onClick={onTrailer}>
              <RiVideoLine size={16} aria-hidden />Lihat Trailer
            </button>}
            <button className={outline} onClick={() => archive.open(id, info.name)}>Arsipkan</button>
          </div>
        </div>
        <div className="relative h-36 w-full overflow-hidden rounded-xl border border-line bg-navy50 sm:w-60">
          <ImageThumbnail src={info.image} />
        </div>
      </div>
      {(info.author || itemCount !== null) && (
        <dl className="grid gap-4 border-t border-line px-6 py-4 text-sm sm:grid-flow-col sm:auto-cols-fr sm:divide-x sm:divide-line">
          {info.author && <div><dt className="text-xs text-muted-foreground">Penulis</dt><dd className="mt-1 break-words font-semibold">{info.author}</dd></div>}
          {itemCount !== null && <div className="sm:[&:not(:first-child)]:pl-6">
            <dt className="text-xs text-muted-foreground">Total kursus</dt><dd className="mt-1 font-semibold">{itemCount} kursus</dd>
          </div>}
          {moduleCount !== null && <div className="sm:pl-6">
            <dt className="text-xs text-muted-foreground">Total materi</dt><dd className="mt-1 font-semibold">{moduleCount} modul</dd>
          </div>}
        </dl>
      )}
      {archive.isOpen && <ArchiveLearningPathModal name={info.name} onClose={archive.close} onConfirm={archive.confirm} error={archive.error} />}
    </header>
  );
}
