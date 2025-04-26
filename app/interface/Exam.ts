export interface ExamAnswer {
  question_id: number;
  answer_id: number;
}

export interface CountdownProps {
  datetime: string;
  durationMinutes: number;
}
