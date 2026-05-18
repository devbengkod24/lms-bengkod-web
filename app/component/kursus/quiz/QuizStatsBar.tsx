"use client";

interface QuizStatsBarProps {
  totalQuestions: number;
  totalPoints: number;
}

const QuizStatsBar: React.FC<QuizStatsBarProps> = ({
  totalQuestions,
  totalPoints,
}) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h4 className="font-semibold text-gray-700 mb-3">Statistik Quiz</h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{totalQuestions}</p>
          <p className="text-xs text-gray-500">Total Soal</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{totalPoints}</p>
          <p className="text-xs text-gray-500">Total Poin</p>
        </div>
      </div>
    </div>
  );
};

export default QuizStatsBar;