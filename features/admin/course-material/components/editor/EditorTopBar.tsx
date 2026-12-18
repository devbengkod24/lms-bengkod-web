import { MaterialDrawerButton, type WorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import type { CategoryType } from "../../types";
import { CategoryBadge } from "./CategoryBadge";
import type { EditorScreenState } from "../../hooks/useEditorScreen";

interface EditorTopBarProps {
  screen: EditorScreenState;
  layout: WorkspaceLayout | null;
}

export function EditorTopBar({ screen, layout }: EditorTopBarProps) {
  const { normalizedCategory, itemName, isArticle, isTopSaving, setIsMaterialDrawerOpen, loadState, hasUnsavedChanges, handleCancel, handlePreview, handleSaveClick } = screen;

  return (
    <div className="w-full px-2 lg:px-4 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {isArticle && layout === "narrow" && (
            <MaterialDrawerButton onClick={() => setIsMaterialDrawerOpen(true)} />
          )}
          {!isArticle && <h1 className="text-xl font-semibold text-primary1">{itemName}</h1>}
          <CategoryBadge type={normalizedCategory as CategoryType} />
        </div>
        <div className="flex items-center gap-2">
          {loadState === "error" && (
            <span className="text-xs text-red-600">Konten gagal dimuat. Muat ulang halaman sebelum menyimpan.</span>
          )}
          {hasUnsavedChanges && !(isArticle && layout === "wide") && (
            <span className="mr-1 text-xs text-neutral3">Belum disimpan</span>
          )}
          <button
            type="button"
            onClick={handlePreview}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 border border-gray-300 bg-white rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            disabled={isTopSaving || loadState !== "ready"}
            className="flex items-center gap-2 px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-semibold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            {isTopSaving ? "Menyimpan..." : loadState === "loading" ? "Memuat..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
