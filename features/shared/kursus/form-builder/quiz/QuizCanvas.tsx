import type { DragEvent } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { RiAddLine } from "@remixicon/react";
import type { BuilderLoadState } from "../shared";
import { QuestionCard } from "./QuestionCard";
import { totalPoints, type QuizQuestion } from "./quizModel";
import { card } from "./quizStyles";

interface QuizCanvasProps {
  questions: QuizQuestion[];
  activeId: string | null;
  loadState: BuilderLoadState;
  isDragOver: boolean;
  onActivate: (id: string) => void;
  onChange: (question: QuizQuestion) => void;
  onDelete: (id: string) => void;
  onReorder: (result: DropResult) => void;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (event: DragEvent) => void;
}

export function QuizCanvas(props: QuizCanvasProps) {
  const { questions, activeId, loadState, isDragOver, onActivate, onChange, onDelete, onReorder, onDragOver, onDragLeave, onDrop } = props;
  const points = totalPoints(questions);
  const dropZone = (
    <div onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
      className={`flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-5 text-center text-xs ${
        isDragOver ? "border-navy700 bg-navy50 text-navy800" : "border-line text-slate-500"}`}>
      <RiAddLine size={18} aria-hidden />
      {isDragOver ? "Lepaskan di sini" : questions.length ? "Seret komponen ke sini untuk menambah soal" : "Belum ada soal. Seret atau klik komponen di panel kiri untuk menambah soal."}
    </div>
  );

  return (
    <section aria-labelledby="quiz-canvas-title" className={`${card} min-w-0 flex-1`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <h2 id="quiz-canvas-title" className="!text-base font-semibold text-ink">Canvas Kuis</h2>
        <span className="inline-flex h-6 items-center rounded-md bg-navy50 px-2 text-xs font-semibold text-navy800">{questions.length} soal</span>
        <span className={`inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold ${points === 100 ? "bg-green-50 text-success" : "bg-amber-50 text-warning"}`}>
          Total: {points} poin
        </span>
        <span className="ml-auto text-xs text-slate-500">Seret soal untuk mengubah urutan</span>
      </div>
      <div className="space-y-3 p-5">
        {loadState === "loading" ? (
          <p role="status" className="rounded-xl border border-line px-4 py-6 text-center text-sm text-slate-500">Memuat soal...</p>
        ) : loadState === "error" ? (
          <p className="rounded-xl border border-red-200 bg-dangerBg px-4 py-6 text-center text-sm text-danger">Soal gagal dimuat dari server.</p>
        ) : (
          <>
            <DragDropContext onDragEnd={onReorder}>
              <Droppable droppableId="questions">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
                    {questions.map((question, index) => (
                      <Draggable key={question.id} draggableId={question.id} index={index}>
                        {(dragProvided, snapshot) => (
                          <div ref={dragProvided.innerRef} {...dragProvided.draggableProps} className="pb-3">
                            <QuestionCard question={question} number={index + 1} active={question.id === activeId} dragging={snapshot.isDragging}
                              dragHandleProps={dragProvided.dragHandleProps} onChange={onChange} onDelete={() => onDelete(question.id)}
                              onFocus={() => onActivate(question.id)} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
            {dropZone}
          </>
        )}
      </div>
    </section>
  );
}
