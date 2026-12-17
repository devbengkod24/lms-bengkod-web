import type { RunningExam } from "../types/runningExam";

function applyAnswers(exam: RunningExam | null, getAnswer: (questionId: number) => number | undefined) {
  if (!exam) return null;
  const data = exam.exams.data.map((question) => {
    const answerId = getAnswer(question.question_id);
    if (answerId === undefined) return question;
    return {
      ...question,
      answers: question.answers.map((answer) => ({ ...answer, selected: answer.answer_id === answerId })),
    };
  });
  return { ...exam, exams: { ...exam.exams, data } };
}

export function applyExamAnswer(exam: RunningExam | null, questionId: number, answerId: number) {
  return applyAnswers(exam, (id) => id === questionId ? answerId : undefined);
}

export function createExamAnswerTracker() {
  let revision = 0;
  const savedAnswers = new Map<number, { answerId: number; revision: number }>();

  return {
    getRevision: () => revision,
    markSaved(questionId: number, answerId: number) {
      savedAnswers.set(questionId, { answerId, revision: ++revision });
    },
    reconcile(exam: RunningExam | null, requestRevision: number) {
      if (requestRevision === revision) return exam;
      return applyAnswers(exam, (questionId) => {
        const saved = savedAnswers.get(questionId);
        return saved && saved.revision > requestRevision ? saved.answerId : undefined;
      });
    },
  };
}
