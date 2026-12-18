"use client";

import { useState, type DragEvent } from "react";
import type { DropResult } from "@hello-pangea/dnd";
import { toast } from "react-toastify";
import ToolboxSidebar, { type Template } from "./ToolboxSidebar";
import type { BuilderLoadState } from "./shared";
import { QuestionListCard } from "./quiz/QuestionListCard";
import { QuizCanvas } from "./quiz/QuizCanvas";
import { fieldsToQuestions, moveQuestion, newQuestion, type QuestionType, type QuizQuestion } from "./quiz/quizModel";
import { QuizSettingsCard } from "./quiz/QuizSettingsCard";
import { useQuizBuilder } from "./quiz/useQuizBuilder";

export type { QuestionOption, QuestionType, QuizQuestion } from "./quiz/quizModel";

interface QuizFormBuilderProps {
  initialTitle?: string;
  courseId?: string;
  itemId?: string;
  subSectionId?: string;
  parentSectionId?: string;
  category?: "quiz" | "article" | "task";
  isSectionLevel?: boolean;
  onLoadStateChange?: (state: BuilderLoadState) => void;
  isAdmin?: boolean;
}

// Builder hanya mengubah draf localStorage; tombol Simpan dan Preview ada di pembungkus editor admin.
export default function QuizFormBuilder({
  initialTitle = "", courseId, itemId, subSectionId, parentSectionId, category = "quiz", isSectionLevel = false, onLoadStateChange, isAdmin = true,
}: QuizFormBuilderProps) {
  const quiz = useQuizBuilder({ initialTitle, courseId, itemId, subSectionId, parentSectionId, isSectionLevel, onLoadStateChange });
  const { questions, setQuestions, activeQuestionId, setActiveQuestionId } = quiz;
  const [draggingType, setDraggingType] = useState<QuestionType | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const append = (added: QuizQuestion[], message: string) => {
    setQuestions((current) => [...current, ...added]);
    setActiveQuestionId(added[0]?.id ?? null);
    toast.success(message);
  };

  const applyTemplate = (template: Template) => {
    if (!template.builder_fields?.length) return;
    append(fieldsToQuestions(template.builder_fields, { defaultPoints: 1, withFieldId: false, withCorrect: true }), "Template diterapkan ke canvas");
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    const templateData = event.dataTransfer.getData("template_data");
    if (templateData) {
      try {
        const template: Template = JSON.parse(templateData);
        if (!template.builder_fields?.length) {
          toast.error("Template tidak memiliki fields");
          return;
        }
        append(fieldsToQuestions(template.builder_fields, { defaultPoints: 1, withFieldId: false, withCorrect: false }), "Template diterapkan ke canvas");
      } catch {
        toast.error("Gagal memuat template");
      }
      return;
    }
    if (!draggingType) return;
    append([newQuestion(draggingType)], "Soal ditambahkan");
    setDraggingType(null);
  };

  const handleDelete = (id: string) => {
    setQuestions((current) => current.filter((q) => q.id !== id));
    if (activeQuestionId === id) setActiveQuestionId(questions.find((q) => q.id !== id)?.id ?? null);
    toast.success("Soal dihapus");
  };

  const selectFromList = (id: string) => {
    setActiveQuestionId(id);
    const target = document.getElementById(`soal-${id}`);
    target?.scrollIntoView({ block: "center" });
    target?.querySelector("textarea")?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-4">
      <QuizSettingsCard title={quiz.quizTitle} onTitleChange={quiz.setQuizTitle} config={quiz.config} setConfig={quiz.setConfig} isSectionLevel={isSectionLevel} />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-4 lg:w-60">
          <ToolboxSidebar
            fill={false}
            category={category}
            courseId={courseId}
            subSectionId={subSectionId}
            isSectionLevel={isSectionLevel}
            isAdmin={isAdmin}
            onDragStart={(type) => setDraggingType(type as QuestionType)}
            onAddComponent={(type) => append([newQuestion(type as QuestionType)], "Soal ditambahkan")}
            onApplyTemplate={applyTemplate}
            onApplyTemplateSuccess={quiz.reloadAfterTemplate}
          />
          <QuestionListCard questions={questions} activeId={activeQuestionId} onSelect={selectFromList} />
        </div>
        <QuizCanvas
          questions={questions}
          activeId={activeQuestionId}
          loadState={quiz.loadState}
          isDragOver={isDragOver && draggingType !== null}
          onActivate={setActiveQuestionId}
          onChange={(updated) => setQuestions((current) => current.map((q) => (q.id === updated.id ? updated : q)))}
          onDelete={handleDelete}
          onReorder={({ source, destination }: DropResult) => {
            if (destination) setQuestions((current) => moveQuestion(current, source.index, destination.index));
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        />
      </div>
    </div>
  );
}
