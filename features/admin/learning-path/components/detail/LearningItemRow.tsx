import { RiDeleteBinLine, RiDraggable, RiEditLine } from "@remixicon/react";
import { badge, iconButton, deleteButton } from "../StatePanel";
import Link from "next/link";
import type { DraggableProvided, DraggableStateSnapshot } from "@hello-pangea/dnd";
import { itemPreview } from "../../utils/learningItem";
import type { LearningItem, PreviewRoutes } from "../../types";
import { ImageThumbnail } from "../../../shared/ImageThumbnail";
import { ItemPreviewButton } from "./ItemPreviewButton";

interface LearningItemRowProps {
  item: LearningItem;
  index: number;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  learningPathId: number;
  previewRoutes: PreviewRoutes;
  onDelete: (itemId: number) => void;
}

export function LearningItemRow({ item, index, provided, snapshot, learningPathId, previewRoutes, onDelete }: LearningItemRowProps) {
  return (
    <div ref={provided.innerRef} {...provided.draggableProps}
      className={`mb-3 flex flex-wrap items-center gap-3 rounded-xl border bg-white p-3 last:mb-0 ${snapshot.isDragging ? "border-navy700 ring-2 ring-navy100" : "border-line"}`}>
      <div {...provided.dragHandleProps} aria-label={`Tarik untuk mengurutkan ${item.title}`}
        className="grid h-11 w-6 cursor-grab place-items-center rounded text-muted-foreground focus-visible:ring-2 focus-visible:ring-navy700">
        <RiDraggable size={18} aria-hidden />
      </div>
      <span className="grid size-7 place-items-center rounded-full bg-navy800 text-sm font-semibold text-white">{index + 1}</span>
      <div className="relative hidden h-10 w-14 overflow-hidden rounded-md border border-line bg-slate-50 sm:block">
        <ImageThumbnail src={item.course?.image} />
      </div>
      <div className="min-w-0 flex-1 break-words">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="!text-sm font-semibold">{item.title}</h3>
          {item.course?.level && <span className={badge}>{item.course.level}</span>}
        </div>
        <p className="mt-1 !text-xs leading-5 text-muted-foreground">
          {[item.course?.module_count != null && `${item.course.module_count} modul`,
            item.course?.title !== item.title && item.course?.title, item.description].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div className="flex gap-2 max-sm:w-full max-sm:justify-end">
        <ItemPreviewButton route={itemPreview(item, previewRoutes)} title={item.title} />
        <Link href={`${learningPathId}/${item.id}/edit`} aria-label={`Edit ${item.title}`} title="Edit" className={iconButton}>
          <RiEditLine size={16} aria-hidden />
        </Link>
        <button onClick={() => onDelete(item.id)} aria-label={`Hapus ${item.title} dari learning path`} title="Hapus" className={deleteButton}>
          <RiDeleteBinLine size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
