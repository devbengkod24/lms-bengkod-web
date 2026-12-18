"use client";

import type { WorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import type { MaterialState } from "@/features/shared/kursus/form-builder/course-material";
import { useEditorScreen } from "../../hooks/useEditorScreen";
import { EditorDialogs } from "./EditorDialogs";
import { EditorTopBar } from "./EditorTopBar";
import { EditorWorkspace } from "./EditorWorkspace";

interface FormBuilderScreenProps {
  layout: WorkspaceLayout | null;
  material: MaterialState;
  onReloadMaterial: () => void;
}

export function FormBuilderScreen({ layout, material, onReloadMaterial }: FormBuilderScreenProps) {
  const screen = useEditorScreen(onReloadMaterial);
  const { isArticle } = screen;

  return (
    <>
      {isArticle && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-slate-100" />
      )}

      {/* Top Bar with Title, Category, and Action Buttons */}
      <EditorTopBar screen={screen} layout={layout} />

      {/* Form Builder - full width */}
      <EditorWorkspace screen={screen} layout={layout} material={material} onReloadMaterial={onReloadMaterial} />
      {/* ↑ penutup div Form Builder yang sebelumnya hilang */}

      <EditorDialogs screen={screen} layout={layout} material={material} onReloadMaterial={onReloadMaterial} />
    </>
  );
}
