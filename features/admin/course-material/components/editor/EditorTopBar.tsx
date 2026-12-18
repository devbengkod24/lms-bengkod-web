import { RiCheckLine, RiEyeLine } from "@remixicon/react";
import { MaterialDrawerButton, type WorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import type { EditorScreenState } from "../../hooks/useEditorScreen";
import { editorCopy } from "../../utils/editorCopy";
import { MaterialBadge } from "../MaterialBadge";
import { outlineButton, pageSubtitle, pageTitle, primaryButton } from "../styles";

interface EditorTopBarProps {
  screen: EditorScreenState;
  layout: WorkspaceLayout | null;
}

export function EditorTopBar({ screen, layout }: EditorTopBarProps) {
  const { normalizedCategory, isFromSection, isArticle, isTopSaving, setIsMaterialDrawerOpen, loadState, hasUnsavedChanges, handleCancel, handlePreview, handleSaveClick } = screen;
  const copy = editorCopy(normalizedCategory, isFromSection);
  const showUnsaved = hasUnsavedChanges && !(isArticle && layout === "wide");

  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4 px-2 pt-2 text-ink lg:px-4">
      <div className="flex min-w-0 items-start gap-3">
        {isArticle && layout === "narrow" && (
          <MaterialDrawerButton onClick={() => setIsMaterialDrawerOpen(true)} />
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className={pageTitle}>{copy.heading}</h1>
            <MaterialBadge label={copy.badge} />
          </div>
          <p className={pageSubtitle}>{copy.subtitle}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {loadState === "error" && (
          <p role="alert" className="max-w-xs text-xs text-red-700">
            Konten gagal dimuat. Muat ulang halaman sebelum menyimpan.
          </p>
        )}
        {showUnsaved && <span className="mr-1 text-xs text-slate-500">Belum disimpan</span>}
        <button type="button" onClick={handlePreview} className={outlineButton}>
          <RiEyeLine size={16} aria-hidden />
          {copy.preview}
        </button>
        <button type="button" onClick={handleCancel} className={outlineButton}>
          Batal
        </button>
        <button type="button" onClick={handleSaveClick} disabled={isTopSaving || loadState !== "ready"} className={primaryButton}>
          <RiCheckLine size={16} aria-hidden />
          {isTopSaving ? "Menyimpan..." : loadState === "loading" ? "Memuat..." : copy.save}
        </button>
      </div>
    </header>
  );
}
