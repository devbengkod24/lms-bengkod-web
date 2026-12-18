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

      <EditorTopBar screen={screen} layout={layout} />

      <EditorWorkspace screen={screen} layout={layout} material={material} onReloadMaterial={onReloadMaterial} />

      <EditorDialogs screen={screen} layout={layout} material={material} onReloadMaterial={onReloadMaterial} />
    </>
  );
}
