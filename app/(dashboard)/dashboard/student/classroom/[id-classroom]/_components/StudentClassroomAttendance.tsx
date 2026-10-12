import React from "react";
import AttendanceChart from "@/features/shared/components/AttendanceChart";
import type {
  StudentPresence,
  StudentAttendanceStatistic,
} from "@/app/interface/Kelas";

interface StudentClassroomAttendanceProps {
  presences: StudentPresence[];
  statistic: StudentAttendanceStatistic | null;
}

const CHART_LABELS = ["Hadir", "Izin", "Tidak Hadir"];
const CHART_COLORS = ["#1e3a8a", "#f59e0b", "#dc2626"];

const StudentClassroomAttendance = ({
  presences,
  statistic,
}: StudentClassroomAttendanceProps) => {
  const getBadgeStyle = (status?: number) => {
    if (status === 5) return "bg-[#ECFDF5] text-[#065F46]";
    if (status === 7) return "bg-[#FEF2F2] text-[#991B1B]";
    if (status === 3) return "bg-[#FFFBEB] text-[#78350F]";
    return "bg-[#F0F5FE] text-[#1B2F6E]";
  };

  const getBadgeText = (
    status: number | undefined,
    label: string | undefined,
  ) => {
    if (status === 5) return "Hadir";
    if (status === 7) return "Tidak Hadir";
    if (status === 3) return "Izin";
    return label || "Aktif";
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-5 gap-4 animate-fadeIn">
      <div className="col-span-2 order-1 lg:order-2">
        <div>
          <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.96484 16.9641H2.96484C1.86026 16.0686 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
                stroke="white"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Persentase Kehadiran
          </h3>
          <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
            <AttendanceChart
              data={[
                statistic?.attended ?? 0,
                statistic?.absent ?? 0,
                statistic?.unattended ?? 0,
              ]}
              labels={CHART_LABELS}
              colors={CHART_COLORS}
            />
          </div>
        </div>
      </div>
      <div className="col-span-1 order-2 lg:order-1 lg:col-span-3 flex flex-col gap-2">
        {presences.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-gray-500 text-sm">
            Belum ada sesi kehadiran
          </div>
        ) : (
          presences.map((presence) => (
            <div
              key={presence.id}
              className="w-full flex items-center justify-between p-5 border border-gray-200 rounded-xl hover:border-[#BFCFFD] transition-colors duration-200"
            >
              <div>
                <p className="text-[13px] font-medium text-gray-800">
                  Pertemuan ke-{presence.week}
                </p>
                <p className="text-[12px] text-gray-400 mt-0.5">
                  {presence.presence_date_formatted}
                </p>
              </div>
              <span
                className={`text-[11.5px] font-medium px-3 py-1.5 rounded-full ${getBadgeStyle(presence.attendance_status)}`}
              >
                {getBadgeText(
                  presence.attendance_status,
                  presence.attendance_status_label,
                )}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default StudentClassroomAttendance;