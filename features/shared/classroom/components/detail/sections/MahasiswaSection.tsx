"use client";

import { ClassroomData } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import { useClassroomGrades } from "../../../hooks/useClassroomGrades";
import { StudentCards } from "./StudentCards";
import { StudentTable } from "./StudentTable";

interface Props {
  kelasItem: ClassroomData;
  role_user: string | undefined;
  isMobile: boolean;
  isFreeClass?: boolean;
  today: string;
  onDownloadRecap: (today: string, id: number, name: string) => void;
  onScoreConfirmation: (
    classroomId: number,
    studentId: number,
    savedScore: number | null
  ) => void;
  onOpenDeleteStudentModal: (student: Student, classroomId: number) => void;
  onOpenMoveStudentModal: (student: Student, classroomId: number) => void;
  onOpenAddStudentModal: () => void;
}

export type StudentViewProps = Props & ReturnType<typeof useClassroomGrades>;

export default function MahasiswaSection(props: Props) {
  const scores = useClassroomGrades(props.kelasItem);
  return (
    <div id="mahasiswa" className="mx-auto">
      {props.isMobile ? <StudentCards {...props} {...scores} /> : <StudentTable {...props} {...scores} />}
    </div>
  );
}
