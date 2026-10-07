import { ClassroomData, Assignment, ClassInformation, Presence, Assistant } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";

export interface UseClassroomOptions {
  classroomId: string;
  role_user: string | undefined;
  access: string | undefined;
}

export interface UseClassroomReturn {
  kelas: ClassroomData[];
  tugas: Assignment[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  currentPage: number;
  currentPageInfo: number;
  totalPages: number;
  activeSection: string;
  isMobile: boolean;
  setSearchTerm: (term: string) => void;
  setCurrentPage: (page: number) => void;
  setCurrentPageInfo: (page: number) => void;
  setActiveSection: (section: string) => void;
  fetchClassrooms: () => Promise<void>;
  isModalOpen: boolean;
  modalMode: "edit" | "create" | null;
  selectedMeeting: Presence | null;
  handleOpenModal: (mode: "edit" | "create", presence?: Presence) => void;
  handleCloseModal: () => void;
  handleSaveMeeting: (meeting: Presence) => Promise<void>;
  handleAddPresence: (classroomId: number, date: string) => Promise<void>;
  handleDeletePresence: (id: string) => Promise<void>;
  chartOptions: any;
  selectedInformation: ClassInformation | null;
  handleOpenModalInfo: (information?: ClassInformation) => void;
  handleCloseModalInfo: () => void;
  handleSaveInfo: (info: ClassInformation, classroomId: number) => Promise<void>;
  handleUpdateInfo: (info: ClassInformation, classroomId: number, infoId: number) => Promise<void>;
  handleDeleteInfo: (classroomId: number, infoId: number) => Promise<void>;
  currentDataInfo: ClassInformation[];
  totalPagesInfo: number;
  isDeleteModalOpen: boolean;
  deleteAction: (() => Promise<void>) | null;
  handleOpenDeleteModal: (fn: () => Promise<void>) => void;
  handleConfirmDelete: () => Promise<void>;
  handleSaveAssist: (postedUser: Assistant, classroomId: number) => Promise<void>;
  handleDeleteAssist: (classroomId: number, assistantId: string) => Promise<void>;
  isAddStudentModalOpen: boolean;
  isDeleteStudentModalOpen: boolean;
  studentToDelete: { student: Student; classroomId: number } | null;
  isMoveStudentModalOpen: boolean;
  studentToMove: { student: Student; classroomId: number } | null;
  handleScoreConfirmation: (classroomId: number, studentId: number, savedScore: number | null) => Promise<void>;
  handleConfirmDeleteStudent: () => Promise<void>;
  handleConfirmMoveStudent: () => Promise<void>;
  handleAddStudentToClassroom: () => Promise<void>;
  handleSearchStudentChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  setIsAddStudentModalOpen: (open: boolean) => void;
  setIsDeleteStudentModalOpen: (open: boolean) => void;
  setStudentToDelete: (data: { student: Student; classroomId: number } | null) => void;
  setIsMoveStudentModalOpen: (open: boolean) => void;
  setStudentToMove: (data: { student: Student; classroomId: number } | null) => void;
  handleDownloadRecap: (date: string, classroomId: number, name: string) => Promise<void>;
  today: string;
}

export type { Student, ClassroomData, Assignment, ClassInformation, Presence, Assistant };
export type ModuleType = "QUIZ" | "ASSIGNMENT";

export interface ModuleItem {
  id: number;
  title: string;
  type: "section" | "sub-section" | "sub-sub-section";
  builder_fields: { needs_manual_grading: boolean; is_auto_graded: boolean }[];
  submission_summary: {
    total_students: number;
    submitted: number;
    pending_grading: number;
    graded: number;
  };
}

export interface ModuleCourse {
  course_id: number;
  course_name: string;
  items: ModuleItem[];
}

export interface ModuleListResponse {
  courses: ModuleCourse[];
}
