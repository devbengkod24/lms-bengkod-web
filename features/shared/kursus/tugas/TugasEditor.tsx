"use client";

import { useState } from "react";
import Button from "@/features/shared/components/Button";

interface Rubric {
  id: string;
  criteria: string;
  points: number;
}

interface TugasData {
  title: string;
  instructions: string;
  rubrics: Rubric[];
  dueDate?: string;
}

interface TugasEditorProps {
  initialData?: TugasData;
  onSave: (data: TugasData) => void;
}

const TugasEditor: React.FC<TugasEditorProps> = ({
  initialData = {
    title: "",
    instructions: "",
    rubrics: [],
    dueDate: "",
  },
  onSave,
}) => {
  const [title, setTitle] = useState(initialData.title);
  const [instructions, setInstructions] = useState(initialData.instructions);
  const [rubrics, setRubrics] = useState<Rubric[]>(
    initialData.rubrics.length > 0
      ? initialData.rubrics
      : [{ id: "1", criteria: "", points: 0 }]
  );
  const [dueDate, setDueDate] = useState(initialData.dueDate || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleAddRubric = () => {
    setRubrics([
      ...rubrics,
      { id: `rubric-${Date.now()}`, criteria: "", points: 0 },
    ]);
  };

  const handleRemoveRubric = (id: string) => {
    if (rubrics.length <= 1) return;
    setRubrics(rubrics.filter((r) => r.id !== id));
  };

  const handleRubricChange = (
    id: string,
    field: "criteria" | "points",
    value: string | number
  ) => {
    setRubrics(
      rubrics.map((r) =>
        r.id === id ? { ...r, [field]: field === "points" ? Number(value) : value } : r
      )
    );
  };

  const handleSave = async () => {
    if (!title.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        title,
        instructions,
        rubrics,
        dueDate,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const totalPoints = rubrics.reduce((sum, r) => sum + r.points, 0);

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] bg-white rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b">
        <h3 className="font-semibold text-lg text-gray-700">Editor Tugas</h3>
        <Button
          text={isSaving ? "Menyimpan..." : "Simpan Tugas"}
          onClick={handleSave}
          disabled={isSaving || !title.trim()}
        />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Judul Tugas
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masukkan judul tugas"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary1 focus:border-primary1"
          />
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Batas Waktu
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary1 focus:border-primary1"
          />
        </div>

        {/* Instructions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Instruksi Tugas
          </label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Masukkan instruksi untuk mahasiswa..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary1 focus:border-primary1 min-h-[150px] resize-y"
          />
        </div>

        {/* Rubrics */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Rubrik Penilaian
            </label>
            <span className="text-sm text-gray-500">
              Total: <span className="font-semibold">{totalPoints}</span> poin
            </span>
          </div>

          <div className="space-y-3">
            {rubrics.map((rubric, index) => (
              <div
                key={rubric.id}
                className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg"
              >
                <span className="text-sm text-gray-500 w-8">
                  #{index + 1}
                </span>
                <input
                  type="text"
                  value={rubric.criteria}
                  onChange={(e) =>
                    handleRubricChange(rubric.id, "criteria", e.target.value)
                  }
                  placeholder="Kriteria penilaian"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary1 focus:border-primary1 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={rubric.points}
                    onChange={(e) =>
                      handleRubricChange(rubric.id, "points", e.target.value)
                    }
                    placeholder="Poin"
                    min="0"
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary1 focus:border-primary1 text-sm text-center"
                  />
                  <span className="text-sm text-gray-500">poin</span>
                </div>
                <button
                  onClick={() => handleRemoveRubric(rubric.id)}
                  disabled={rubrics.length <= 1}
                  className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleAddRubric}
            className="mt-3 flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              width="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Tambah Kriteria
          </button>
        </div>
      </div>
    </div>
  );
};

export default TugasEditor;