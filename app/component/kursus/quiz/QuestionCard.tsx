"use client";

import { Question, QuestionType } from "./QuizEditor";

interface QuestionCardProps {
  question: Question;
  index: number;
  isSelected: boolean;
  onClick: () => void;
  onUpdate: (question: Question) => void;
  onDelete: (id: string) => void;
  isDragging: boolean;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: "Single Choice",
  multiple_choice: "Multiple Choice",
  essay: "Essay",
  short_answer: "Jawaban Singkat",
};

const TYPE_COLORS: Record<QuestionType, string> = {
  single_choice: "bg-blue-100 text-blue-700",
  multiple_choice: "bg-purple-100 text-purple-700",
  essay: "bg-green-100 text-green-700",
  short_answer: "bg-orange-100 text-orange-700",
};

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  isSelected,
  onClick,
  onUpdate,
  onDelete,
  isDragging,
}) => {
  const handleQuestionChange = (text: string) => {
    onUpdate({ ...question, question: text });
  };

  const handlePointsChange = (points: number) => {
    onUpdate({ ...question, points });
  };

  const handleOptionChange = (optionId: string, text: string) => {
    if (!question.options) return;
    const updatedOptions = question.options.map((opt) =>
      opt.id === optionId ? { ...opt, text } : opt
    );
    onUpdate({ ...question, options: updatedOptions });
  };

  const handleAddOption = () => {
    if (!question.options) return;
    const newOption = { id: `opt-${Date.now()}`, text: "" };
    onUpdate({ ...question, options: [...question.options, newOption] });
  };

  const handleRemoveOption = (optionId: string) => {
    if (!question.options || question.options.length <= 2) return;
    const updatedOptions = question.options.filter((opt) => opt.id !== optionId);
    onUpdate({ ...question, options: updatedOptions });
  };

  const handleCorrectAnswerChange = (optionId: string, checked: boolean) => {
    if (question.type === "single_choice") {
      onUpdate({ ...question, correctAnswer: checked ? optionId : "" });
    } else if (question.type === "multiple_choice") {
      const current = Array.isArray(question.correctAnswer)
        ? question.correctAnswer
        : [];
      const newAnswer = checked
        ? [...current, optionId]
        : current.filter((id) => id !== optionId);
      onUpdate({ ...question, correctAnswer: newAnswer });
    }
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition-all ${
        isSelected ? "border-primary1 shadow-md" : "border-gray-200"
      } ${isDragging ? "shadow-xl" : ""}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-medium">
            #{index}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              TYPE_COLORS[question.type]
            }`}
          >
            {TYPE_LABELS[question.type]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <label className="text-xs text-gray-500">Poin:</label>
            <input
              type="number"
              value={question.points}
              onChange={(e) => handlePointsChange(parseInt(e.target.value) || 0)}
              onClick={(e) => e.stopPropagation()}
              className="w-12 px-2 py-1 border rounded text-sm text-center"
              min="0"
            />
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(question.id);
            }}
            className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Question Text */}
      <div className="mb-4">
        <textarea
          value={question.question}
          onChange={(e) => handleQuestionChange(e.target.value)}
          placeholder="Ketik pertanyaan di sini..."
          className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary1"
          rows={2}
        />
      </div>

      {/* Options for choice questions */}
      {question.options && (
        <div className="space-y-2 pl-4">
          {question.options.map((option, optIndex) => {
            const isCorrect =
              question.type === "single_choice"
                ? question.correctAnswer === option.id
                : Array.isArray(question.correctAnswer) &&
                  question.correctAnswer.includes(option.id);

            return (
              <div
                key={option.id}
                className={`flex items-center gap-2 p-2 rounded border ${
                  isCorrect ? "border-green-500 bg-green-50" : "border-gray-200"
                }`}
              >
                <input
                  type={question.type === "multiple_choice" ? "checkbox" : "radio"}
                  checked={isCorrect || false}
                  onChange={(e) =>
                    handleCorrectAnswerChange(option.id, e.target.checked)
                  }
                  className="w-4 h-4"
                />
                <input
                  type="text"
                  value={option.text}
                  onChange={(e) => handleOptionChange(option.id, e.target.value)}
                  placeholder={`Opsi ${optIndex + 1}`}
                  className="flex-1 p-1 border border-gray-200 rounded text-sm focus:outline-none focus:border-primary1"
                />
                {question.options && question.options.length > 2 && (
                  <button
                    onClick={() => handleRemoveOption(option.id)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={handleAddOption}
            className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="14"
              width="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Tambah Opsi
          </button>
        </div>
      )}

      {/* Short answer hint */}
      {question.type === "short_answer" && (
        <div className="pl-4 text-sm text-gray-500 italic">
          Jawaban benar:{" "}
          <input
            type="text"
            value={question.correctAnswer as string || ""}
            onChange={(e) =>
              onUpdate({ ...question, correctAnswer: e.target.value })
            }
            placeholder="Ketik jawaban benar"
            className="ml-1 px-2 py-1 border-b border-gray-300 focus:outline-none"
          />
        </div>
      )}

      {/* Essay hint */}
      {question.type === "essay" && (
        <div className="pl-4 text-sm text-gray-500 italic">
          Soal essay tidak memiliki opsi. Mahasiswa menjawab dengan paragraf.
        </div>
      )}
    </div>
  );
};

export default QuestionCard;