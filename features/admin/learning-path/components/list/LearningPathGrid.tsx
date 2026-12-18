import Link from "next/link";
import { RiArchiveLine, RiDeleteBinLine, RiEditLine, RiEyeLine, RiRestartLine } from "@remixicon/react";
import { badgeCategoryName } from "../../utils/learningPathList";
import type { LearningPathItem } from "../../types";
import { badge, deleteButton, iconButton } from "../StatePanel";
import { CourseThumbnail } from "../detail/CourseThumbnail";

type Action = (id: number, name: string) => void;

interface Props {
  paths: LearningPathItem[];
  onArchive: Action;
  onRestore: Action;
  onPermanentDelete?: Action;
  archived: boolean;
}

export function LearningPathGrid({ paths, archived, onArchive, onRestore, onPermanentDelete }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {paths.map(({ id, name, path_category, image, short_description, archived_at, is_archived }) => {
        const category = badgeCategoryName(path_category);
        const href = `learning-path/${id}`;
        return (
          <article key={id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white">
            <div className="relative h-[120px] border-b border-line bg-slate-50">
              <CourseThumbnail src={image} />
            </div>
            <div className="flex-1 break-words p-4">
              <div className="flex flex-wrap items-center gap-2">
                {category && <span className={badge}>{category}</span>}
                {typeof is_archived === "boolean" && (
                  <span className={`ml-auto rounded-md text-xs ${is_archived ? "text-warning" : "text-success"}`}>
                    <span aria-hidden>● </span>{is_archived ? "Diarsipkan" : "Aktif"}
                  </span>
                )}
              </div>
              <h2 className="mt-2 !text-base font-bold leading-6">
                {archived ? name : <Link href={href} className="hover:text-navy700">{name}</Link>}
              </h2>
              {short_description && <p className="mt-1 line-clamp-2 !text-[13px] leading-5 text-muted-foreground">{short_description}</p>}
            </div>
            <footer className="mx-4 flex flex-wrap items-center gap-2 border-t border-line py-3 text-xs text-muted-foreground">
              {archived ? (
                <>
                  {archived_at && <time dateTime={archived_at}>{new Date(archived_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</time>}
                  <button className="ml-auto inline-flex h-8 items-center gap-2 rounded-lg border border-line px-3 text-navy800 hover:bg-navy50"
                    onClick={() => onRestore(id, name)}>
                    <RiRestartLine size={16} aria-hidden /> Pulihkan<span className="sr-only">{name}</span>
                  </button>
                  {onPermanentDelete && <button onClick={() => onPermanentDelete(id, name)} aria-label={`Hapus permanen ${name}`}
                    title="Hapus Permanen" className={deleteButton}><RiDeleteBinLine size={16} aria-hidden /></button>}
                </>
              ) : (
                <>
                  <Link href={href} className="mr-auto inline-flex h-8 items-center rounded-lg border border-line bg-slate-50 px-3 font-medium text-navy800 hover:bg-navy50">
                    Lihat Silabus<span className="sr-only"> {name}</span>
                  </Link>
                  <Link href={href} title="Lihat detail" aria-label={`Lihat detail ${name}`} className={iconButton}>
                    <RiEyeLine size={16} aria-hidden />
                  </Link>
                  <Link href={`${href}/edit`} aria-label={`Edit ${name}`} title="Edit" className={iconButton}>
                    <RiEditLine size={16} aria-hidden />
                  </Link>
                  <button onClick={() => onArchive(id, name)} aria-label={`Arsipkan ${name}`} title="Arsipkan" className={iconButton}>
                    <RiArchiveLine size={16} aria-hidden />
                  </button>
                </>
              )}
            </footer>
          </article>
        );
      })}
    </div>
  );
}
