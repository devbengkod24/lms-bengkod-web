"use client";

import { useEnrollClassroom } from "../hooks/useEnrollClassroom";
import Cookies from "js-cookie";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { EnrollClassroomTable } from "./EnrollClassroomTable";
import { ConfirmEnrollment } from "./ConfirmEnrollment";
import { EnrollmentHeader } from "./EnrollmentHeader";

export function EnrollClassroom({ pathId }: { pathId: number }) {
  const { classrooms, selected, setSelected, error, submitError, setSubmitError, pending, submitting, activate } = useEnrollClassroom(pathId);

  if (selected) {
    return (
      <ConfirmEnrollment classroom={selected} token={Cookies.get("token_enroll") ?? ""} pending={pending} error={submitError}
        onSubmit={() => { void activate(selected); }}
        onBack={() => {
          if (submitting.current) return;
          setSelected(null);
          setSubmitError("");
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <EnrollmentHeader step={2} title="Pilih Jadwal Kelas" description="Kelas yang tampil sesuai kategori dan periode token pendaftaran." />
      {error ? <StudentDataState state="error" message={error} /> : !classrooms ? <StudentDataState state="loading" message="Memuat pilihan kelas…" />
        : classrooms.length ? <EnrollClassroomTable classrooms={classrooms} onSelect={setSelected} />
          : <StudentDataState state="empty" message="Belum ada kelas yang tersedia untuk jalur ini." />}
    </div>
  );
}
