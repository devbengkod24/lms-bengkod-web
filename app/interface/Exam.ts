export interface ExamAnswer {
  question_id: number;
  answer_id: number;
}

export interface CountdownProps {
  datetime: string;
  durationMinutes: number;
}

export interface ExamQuestion {
  question: string;
  answer: string;
  opsi_1: string;
  opsi_2: string;
  opsi_3: string;
}

export interface ExamQuestionExcel {
  file: File;
}
