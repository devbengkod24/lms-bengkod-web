import {
  autoUpdate, flip, FloatingFocusManager, FloatingPortal, offset, shift,
  useClick, useDismiss, useFloating, useInteractions, useRole,
} from "@floating-ui/react";
import { ReviewForm, type ReviewFormProps } from "./ReviewForm";
import { RiEditLine, RiFileLine } from "@remixicon/react";
import type { Absence } from "@/features/shared/absence";

const button = "inline-grid size-8 shrink-0 place-items-center rounded-lg border transition-colors focus-visible:ring-2 focus-visible:ring-navy700";

export function Attachment({ row }: { row: Absence }) {
  return row.attachment ? (
    <a href={row.attachment} target="_blank" rel="noopener noreferrer" title="Buka Dokumen"
      aria-label={`Buka dokumen ${row.student?.name}`}
      className={`${button} border-navy100 bg-navy50 text-navy800 hover:bg-navy100`}>
      <RiFileLine size={16} aria-hidden />
    </a>
  ) : <span className="text-slate-400">—</span>;
}

interface Props {
  row: Absence;
  disabled: boolean;
  expanded: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: ReviewFormProps["onSave"];
}

export function ReviewActions({ row, disabled, expanded, onOpenChange, onSave }: Props) {
  const { refs, floatingStyles, context } = useFloating({
    open: expanded,
    onOpenChange: (open) => {
      if (!disabled) onOpenChange(open);
    },
    placement: "bottom-end",
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip({ padding: 12 }), shift({ padding: 12, crossAxis: true })],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context), useDismiss(context), useRole(context),
  ]);

  return (
    <>
      <button ref={refs.setReference} type="button" disabled={disabled} {...getReferenceProps()}
        title="Ubah status" aria-label={`Ubah status ${row.student?.name}`}
        className={`${button} border-line text-navy800 hover:bg-navy50 aria-expanded:border-navy100 aria-expanded:bg-navy50`}>
        <RiEditLine size={16} aria-hidden />
      </button>
      {expanded && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div ref={refs.setFloating} style={floatingStyles} {...getFloatingProps()}
              aria-label={`Verifikasi pengajuan ${row.student?.name}`}
              className="z-[100] max-h-[calc(100dvh-24px)] w-80 max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-line bg-white p-4 text-left text-sm text-ink shadow-xl">
              <ReviewForm row={row} saving={disabled} onCancel={() => onOpenChange(false)} onSave={onSave} />
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
