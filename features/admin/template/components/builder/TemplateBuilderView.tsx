"use client";

import React from "react";
import { Button } from "@/features/shared/ui";
import { RiCheckLine, RiEyeLine, RiLoader4Line } from "@remixicon/react";
import { useTemplateBuilder } from "../../hooks/useTemplateBuilder";
import { BUILDER_CATEGORY_META } from "../../types/builder";
import { TemplateToolbox } from "./TemplateToolbox";
import { TemplateCanvas } from "./TemplateCanvas";
import { TemplateInspector } from "./TemplateInspector";
import { TemplatePreviewModal } from "./TemplatePreviewModal";

interface TemplateBuilderViewProps {
  templateId?: string;
}

export function TemplateBuilderView({ templateId }: TemplateBuilderViewProps) {
  return <TemplateBuilder key={templateId} templateId={templateId} />;
}

function TemplateBuilder({ templateId }: TemplateBuilderViewProps) {
  const {
    canSave,
    loadError,
    retry,
    backToList,
    isEditing,
    isLoading,
    isSubmitting,
    category,
    title,
    setTitle,
    description,
    setDescription,
    components,
    selectedId,
    setSelectedId,
    selectedComponent,
    addComponent,
    removeComponent,
    moveComponent,
    updateComponent,
    handleSave,
    isPreviewOpen,
    setIsPreviewOpen,
  } = useTemplateBuilder(templateId === undefined ? undefined : Number(templateId));

  const meta = BUILDER_CATEGORY_META[category];

  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-line bg-white">
        <div className="flex items-center gap-2.5 !text-[13px] text-muted-foreground">
          <RiLoader4Line size={18} className="animate-spin text-navy800" />
          <span>Memuat data template...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="!text-[20px] !font-semibold tracking-tight text-ink">
              {isEditing ? `Edit Template ${meta.badge}` : meta.title}
            </h1>
            <span className="inline-flex items-center rounded-md border border-navy100 bg-navy50 px-2.5 py-0.5 !text-[12px] !font-medium text-navy800">
              {meta.badge}
            </span>
          </div>
          <p className="mt-1 !text-[13px] !font-normal text-muted-foreground">
            {meta.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={Boolean(loadError)}
            onClick={() => setIsPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-lineStrong bg-white px-3.5 py-2 !text-[13px] !font-medium text-ink transition-colors hover:bg-canvas"
          >
            <RiEyeLine size={15} className="text-muted-foreground" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy900 px-4 py-2 !text-[13px] !font-medium text-white transition-colors hover:bg-navy950 disabled:opacity-60"
          >
            {isSubmitting ? (
              <RiLoader4Line size={15} className="animate-spin" />
            ) : (
              <RiCheckLine size={15} />
            )}
            <span>{isSubmitting ? "Menyimpan..." : "Simpan Template"}</span>
          </button>
        </div>
      </div>

      {loadError ? (
        <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <div role="alert">
            <p className="font-medium text-danger">Detail template gagal dimuat</p>
            <p className="mt-2 text-sm text-text">{loadError}</p>
            <p className="text-sm text-muted">Muat ulang detail sebelum menyimpan perubahan.</p>
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={backToList}>Kembali</Button>
            <Button type="button" onClick={retry} className="bg-navy800 hover:bg-navy700">Coba Lagi</Button>
          </div>
        </div>
      ) : (
      <>
      <div className="grid grid-cols-1 gap-4 items-stretch lg:grid-cols-[220px_minmax(0,1fr)_280px]">
        <TemplateToolbox tools={meta.tools} onAddTool={addComponent} />

        <div className="flex flex-col gap-4 min-w-0">
          <section className="rounded-xl border border-line bg-white p-4 space-y-3">
            <div>
              <label htmlFor="template-title" className="block !text-[12px] !font-medium text-ink mb-1.5">
                Nama Template
              </label>
              <input
                id="template-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan nama template.."
                className="h-9 w-full rounded-lg border border-line px-3 !text-[13px] text-ink placeholder:text-[#9CA3AF] focus:border-navy800 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="template-description" className="block !text-[12px] !font-medium text-ink mb-1.5">
                Keterangan
              </label>
              <textarea
                id="template-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tambahkan deskripsi singkat jika diperlukan.."
                className="w-full resize-none rounded-lg border border-line px-3 py-2 !text-[13px] text-ink placeholder:text-[#9CA3AF] focus:border-navy800 focus:outline-none"
              />
            </div>
          </section>

          <TemplateCanvas
            components={components}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onAddComponent={addComponent}
            onMoveComponent={moveComponent}
            onRemoveComponent={removeComponent}
          />
        </div>

        <TemplateInspector
          component={selectedComponent}
          onUpdate={updateComponent}
        />
      </div>

      <TemplatePreviewModal
        open={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        category={category}
        title={title}
        description={description}
        components={components}
      />
      </>
      )}
    </div>
  );
}
