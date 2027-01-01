"use client";

import { RiAddLine, RiArrowDownSLine, RiArrowRightSLine, RiDeleteBinLine, RiDraggable, RiEditLine } from "@remixicon/react";
import type { DraggableProvided } from "@hello-pangea/dnd";

const button = "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
export const primary = `${button} bg-navy800 font-semibold text-white hover:bg-navy900`;
export const secondary = `${button} border border-lineStrong bg-white text-text hover:bg-navy50`;
export const danger = `${button} bg-danger font-semibold text-white hover:bg-red-800`;
export const badge = "inline-flex shrink-0 items-center rounded-md px-2 py-1 text-xs font-semibold";
export const icon = "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-navy50 hover:text-navy800 focus-visible:ring-2 focus-visible:ring-navy700 max-sm:size-11";

export function DragHandle({ provided, name, onMove }: {
  provided: DraggableProvided; name: string; onMove?: (step: number) => void;
}) {
  return (
    <div {...provided.dragHandleProps} aria-label={`Urutkan ${name}`}
      title={onMove ? "Alt + panah atas/bawah untuk pindah ke kelompok sebelumnya/berikutnya" : undefined}
      aria-keyshortcuts={onMove ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
      onKeyDown={event => {
        if (!onMove || !event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        onMove(event.key === "ArrowUp" ? -1 : 1);
      }}
      className="grid h-9 w-6 shrink-0 cursor-grab place-items-center rounded-md text-muted-foreground hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700 max-sm:size-11">
      <RiDraggable size={16} aria-hidden />
    </div>
  );
}

export function ExpandButton({ expanded, name, toggle }: { expanded: boolean; name: string; toggle: () => void }) {
  const Chevron = expanded ? RiArrowDownSLine : RiArrowRightSLine;
  return (
    <button type="button" aria-expanded={expanded} onClick={toggle} aria-label={`${expanded ? "Tutup" : "Buka"} ${name}`}
      className={`${icon} aria-expanded:bg-navy50 aria-expanded:text-navy800`}>
      <Chevron size={18} aria-hidden />
    </button>
  );
}

interface Actions {
  name: string;
  addLabel?: string;
  onAdd?: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RowActions({ name, addLabel, onAdd, onEdit, onDelete }: Actions) {
  return (
    <div className="ml-auto flex shrink-0 items-center gap-1">
      {onAdd && (
        <button type="button" onClick={onAdd} className={`${secondary} !h-8 !gap-1 !px-3 !text-navy800 max-sm:!h-11`}>
          <RiAddLine size={15} aria-hidden />{addLabel}<span className="sr-only"> untuk {name}</span>
        </button>
      )}
      <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} title="Edit" className={`${icon} border border-line bg-white text-slate-600`}><RiEditLine size={16} aria-hidden /></button>
      <button type="button" onClick={onDelete} aria-label={`Hapus ${name}`} title="Hapus" className={`${icon} border border-red-200 bg-white !text-red-600 hover:!bg-red-50 hover:!text-danger`}>
        <RiDeleteBinLine size={16} aria-hidden />
      </button>
    </div>
  );
}
