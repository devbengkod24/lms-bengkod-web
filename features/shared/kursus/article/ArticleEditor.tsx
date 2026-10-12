"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";

const CrepeEditor = dynamic(
  () => import("@/features/shared/markdown-editor/Crepe"),
  { ssr: false }
);

interface ArticleEditorProps {
  initialContent?: string;
  onSave: (content: string) => void;
}

const ArticleEditor: React.FC<ArticleEditorProps> = ({
  initialContent = "",
  onSave,
}) => {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = useCallback((markdown: string) => {
    setContent(markdown);
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(content);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] bg-white rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
        <h3 className="font-semibold text-gray-700">Editor Artikel</h3>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isSaving ? "Menyimpan..." : "Simpan Artikel"}
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        <CrepeEditor onChange={handleChange} />
      </div>
    </div>
  );
};

export default ArticleEditor;