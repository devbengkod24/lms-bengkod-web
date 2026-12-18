import ArticleFormBuilder from "@/features/shared/kursus/form-builder/ArticleFormBuilder";
import CourseMaterialNav from "@/features/shared/kursus/form-builder/CourseMaterialNav";
import ArticleOutline from "@/features/shared/kursus/form-builder/article-editor/ArticleOutline";
import QuizFormBuilder from "@/features/shared/kursus/form-builder/QuizFormBuilder";
import TugasFormBuilder from "@/features/shared/kursus/form-builder/TugasFormBuilder";
import ArticleWorkspace, { OutlinePopover, type WorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import type { MaterialState } from "@/features/shared/kursus/form-builder/course-material";
import type { EditorScreenState } from "../../hooks/useEditorScreen";

interface EditorWorkspaceProps {
  screen: EditorScreenState;
  layout: WorkspaceLayout | null;
  material: MaterialState;
  onReloadMaterial: () => void;
}

export function EditorWorkspace({ screen, layout, material, onReloadMaterial }: EditorWorkspaceProps) {
  const { searchParams, category, normalizedCategory, itemId, subSectionId, isFromSection, fromPreview, isArticle, title, setBuilderLoadState, articleEditor, setArticleEditor, activeMaterialKey, hasUnsavedChanges, markArticleUnsaved, handleCancel, handleQuizSave, handleTugasSave } = screen;

  return (
    <div className="w-full px-2 lg:px-4 pb-4 pt-4">
      {isArticle && (
        <ArticleWorkspace
          layout={layout}
          navigation={
            <CourseMaterialNav
              state={material}
              activeKey={activeMaterialKey}
              onRetry={onReloadMaterial}
            />
          }
          outline={<ArticleOutline editor={articleEditor} isSaved={!hasUnsavedChanges} />}
        >
          <ArticleFormBuilder
            initialTitle={title}
            itemId={itemId}
            parentSectionId={searchParams.get("parentSectionId")}
            isSectionLevel={isFromSection}
            isAdmin={true}
            onChange={markArticleUnsaved}
            onEditorReady={setArticleEditor}
            toolbarAction={
              layout && layout !== "wide" ? (
                <OutlinePopover>
                  {(close) => (
                    <ArticleOutline
                      editor={articleEditor}
                      isSaved={!hasUnsavedChanges}
                      onHeadingSelect={close}
                    />
                  )}
                </OutlinePopover>
              ) : null
            }
          />
        </ArticleWorkspace>
      )}
      {normalizedCategory === "quiz" && (
        <QuizFormBuilder
          initialTitle={title}
          courseId={searchParams.get("courseId") || ""}
          itemId={itemId}
          subSectionId={subSectionId}
          parentSectionId={searchParams.get("parentSectionId") ?? undefined}
          category="quiz"
          isSectionLevel={isFromSection}
          onSave={handleQuizSave}
          onCancel={handleCancel}
          showHeaderButtons={false}
          onLoadStateChange={setBuilderLoadState}
          isAdmin={true}
        />
      )}
      {normalizedCategory === "tugas" && (
        <TugasFormBuilder
          initialTitle={title}
          fromPreview={fromPreview}
          courseId={searchParams.get("courseId") || ""}
          itemId={itemId}
          subSectionId={subSectionId}
          parentSectionId={searchParams.get("parentSectionId") ?? undefined}
          category="task"
          isSectionLevel={isFromSection}
          onSave={handleTugasSave}
          onCancel={handleCancel}
          showHeaderButtons={false}
          onLoadStateChange={setBuilderLoadState}
          isAdmin={true}
        />
      )}
    </div>
  );
}
