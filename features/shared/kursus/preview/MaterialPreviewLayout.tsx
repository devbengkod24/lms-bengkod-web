import type { ReactNode } from "react";
import { materialBadge, materialKindOf, previewCopy, type MaterialKind } from "./editorCopy";
import { MaterialBadge } from "./MaterialBadge";
import { PreviewSkeleton } from "./PreviewSkeleton";

interface Props {
  category: MaterialKind;
  isSectionLevel?: boolean;
  loading: boolean;
  framed?: boolean;
  children: ReactNode;
}

export function MaterialPreviewLayout({ category, isSectionLevel = false, loading, framed = true, children }: Props) {
  const copy = previewCopy(category);
  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="!text-2xl font-bold leading-8">{copy.heading}</h1>
          <MaterialBadge label={materialBadge(materialKindOf(category), isSectionLevel)} />
        </div>
        <p className="mt-1 !text-sm leading-5 text-slate-500">{copy.subtitle}</p>
      </header>
      {loading ? <PreviewSkeleton /> : framed ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white p-4 md:p-6">
          {children}
        </div>
      ) : children}
    </section>
  );
}
