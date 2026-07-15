"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import QuestionCard from "./QuestionCard";
import QuizStatsBar from "./QuizStatsBar";

export type QuestionType = "multiple_choice" | "single_choice" | "essay" | "short_answer";

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: { id: string; text: string }[];
  correctAnswer?: string | string[];
  points: number;
}

export interface QuizEditorProps {
  initialQuestions?: Question[];
  onSave: (questions: Question[]) => void;
}

const QuizEditor: React.FC<QuizEditorProps> = ({
  initialQuestions = [],
  onSave,
}) => {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    initialQuestions[0]?.id || null
  );

  const handleDragEnd = (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    const newQuestions = Array.from(questions);
    const [reordered] = newQuestions.splice(source.index, 1);
    newQuestions.splice(destination.index, 0, reordered);

    setQuestions(newQuestions);
  };

  const handleAddQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      type,
      question: "",
      options:
        type === "multiple_choice" || type === "single_choice"
          ? [
              { id: `opt-${Date.now()}-1`, text: "" },
              { id: `opt-${Date.now()}-2`, text: "" },
            ]
          : undefined,
      points: type === "essay" ? 10 : type === "short_answer" ? 5 : 2,
    };

    setQuestions([...questions, newQuestion]);
    setSelectedQuestionId(newQuestion.id);
  };

  const handleUpdateQuestion = (updated: Question) => {
    setQuestions(
      questions.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
    if (selectedQuestionId === id) {
      setSelectedQuestionId(questions[0]?.id || null);
    }
  };

  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  return (
    <div className="flex h-[calc(100vh-200px)] bg-gray-50 rounded-lg overflow-hidden">
      {/* Left Panel - Question Canvas */}
      <div className="w-2/3 bg-white border-r p-4 overflow-y-auto">
        <div className="mb-4">
          <h3 className="font-semibold text-lg mb-2">Soal Quiz</h3>
          <p className="text-sm text-gray-500">
            Seret komponen untuk mengubah urutan soal
          </p>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="questions">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-3"
              >
                {questions.map((question, index) => (
                  <Draggable
                    key={question.id}
                    draggableId={question.id}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <QuestionCard
                          question={question}
                          index={index + 1}
                          isSelected={selectedQuestionId === question.id}
                          onClick={() => setSelectedQuestionId(question.id)}
                          onUpdate={handleUpdateQuestion}
                          onDelete={handleDeleteQuestion}
                          isDragging={snapshot.isDragging}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {questions.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p>Belum ada soal</p>
            <p className="text-sm">Tambahkan soal baru dari panel kanan</p>
          </div>
        )}
      </div>

      {/* Right Panel - Stats & Actions */}
      <div className="w-1/3 bg-gray-50 p-4 overflow-y-auto">
        <QuizStatsBar
          totalQuestions={questions.length}
          totalPoints={totalPoints}
        />

        <div className="mt-6 space-y-3">
          <p className="font-medium text-sm text-gray-700">Tambah Soal:</p>
          <button
            onClick={() => handleAddQuestion("single_choice")}
            className="w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            + Pilihan Ganda (Single)
          </button>
          <button
            onClick={() => handleAddQuestion("multiple_choice")}
            className="w-full py-2 px-4 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            + Pilihan Ganda (Multiple)
          </button>
          <button
            onClick={() => handleAddQuestion("essay")}
            className="w-full py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            + Essay
          </button>
          <button
            onClick={() => handleAddQuestion("short_answer")}
            className="w-full py-2 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            + Jawaban Singkat
          </button>
        </div>

        {questions.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <button
              onClick={() => onSave(questions)}
              className="w-full py-3 px-4 bg-primary1 hover:bg-primary2 text-white rounded-lg transition-colors font-medium"
            >
              Simpan Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizEditor;