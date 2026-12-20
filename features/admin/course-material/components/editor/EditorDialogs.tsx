import CourseMaterialNav from "@/features/shared/kursus/form-builder/CourseMaterialNav";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { MaterialDrawer, type WorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import type { MaterialState } from "@/features/shared/kursus/form-builder/course-material";
import type { EditorScreenState } from "../../hooks/useEditorScreen";

interface EditorDialogsProps {
  screen: EditorScreenState;
  layout: WorkspaceLayout | null;
  material: MaterialState;
  onReloadMaterial: () => void;
}

export function EditorDialogs({ screen, layout, material, onReloadMaterial }: EditorDialogsProps) {
  const { isArticle, title, isMaterialDrawerOpen, activeMaterialKey, closeMaterialDrawer, pendingLeaveHref, setPendingLeaveHref, leaveWithoutSaving, showSaveSuccess, setShowSaveSuccess, showSaveError, setShowSaveError, saveErrorMessage } = screen;

  return (
  <>
      {isArticle && layout === "narrow" && (
        <MaterialDrawer isOpen={isMaterialDrawerOpen} onClose={closeMaterialDrawer}>
          <CourseMaterialNav
            state={material}
            activeKey={activeMaterialKey}
            onRetry={onReloadMaterial}
            onNavigate={closeMaterialDrawer}
            action={
              <button
                type="button"
                onClick={closeMaterialDrawer}
                autoFocus
                className="inline-flex h-8 cursor-pointer items-center rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-navy50 hover:text-navy800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700"
              >
                Tutup
              </button>
            }
          />
        </MaterialDrawer>
      )}

      {/* Save Success Modal */}
      <ConfirmModal
        isOpen={showSaveSuccess}
        onClose={() => setShowSaveSuccess(false)}
        variant="success"
        title="Berhasil Disimpan!"
        message="Perubahan berhasil disimpan."
      />

      {/* Save Error Modal */}
      <ConfirmModal
        isOpen={showSaveError}
        onClose={() => setShowSaveError(false)}
        variant="error"
        title="Gagal Menyimpan"
        message={saveErrorMessage || "Terjadi kesalahan saat menyimpan."}
      />

      <ConfirmModal
        isOpen={pendingLeaveHref !== null}
        onClose={() => setPendingLeaveHref(null)}
        onConfirm={leaveWithoutSaving}
        variant="confirm"
        title="Perubahan belum disimpan"
        message={isArticle ? "Perubahan pada artikel ini akan hilang jika kamu keluar sekarang." : "Perubahan pada tugas ini akan hilang jika kamu keluar sekarang."}
        confirmText="Keluar tanpa simpan"
        cancelText="Tetap di sini"
      />
  </>
  );
}
