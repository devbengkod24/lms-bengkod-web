export interface RunningExam {
  course: string;
  duration: number;
  start_time: string;
  exams: {
    last_page: number;
    data: { question_id: number; question: string; answers: { answer_id: number; answer: string; selected: boolean }[] }[];
  };
}
