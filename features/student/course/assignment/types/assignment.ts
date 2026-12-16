export interface AssignmentBlock {
  id: number;
  type: string;
  content?: string;
  points?: number;
  is_locked?: boolean;
}

export interface AssignmentViewProps {
  title: string;
  blocks: AssignmentBlock[];
  isStudent: boolean;
  isSubmitted: boolean;
  submittedAt: string;
  isPendingGrading: boolean;
  score: number;
  latestScore?: number;
  totalPoints?: number;
  getSubmittedAnswer: (blockId: number) => string;
  getSubmittedScore: (blockId: number) => string | null;
  uploadedFiles: Record<string, File | null>;
  setUploadedFiles: React.Dispatch<React.SetStateAction<Record<string, File | null>>>;
  isSubmitting: boolean;
  showSubmitModal: boolean;
  setShowSubmitModal: (v: boolean) => void;
  onConfirmSubmit: () => void;
  contentId?: number;
  isClassExpired?: boolean;
}
