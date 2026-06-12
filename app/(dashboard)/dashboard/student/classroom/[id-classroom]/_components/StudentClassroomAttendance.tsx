import React, { useEffect, useState } from "react";
import { getClassroomPresence2 } from "@/app/api/student/course";
import AttendanceChart from "@/app/component/general/AttendanceChart";

const StudentClassroomAttendance = ({ classroomId }) => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const attendanceData = {
    data: [50, 30, 20],
    labels: ["Hadir", "Izin", "Tidak Hadir"],
    colors: ["#1e3a8a", "#f59e0b", "#dc2626"],
  };

  const [presencesData, setPresencesData] = useState({
    statistic: {
      totalPresence: 0,
      attended: 0,
      attended_percentage: 0,
      absent: 0,
      absent_percentage: 0,
      unattended: 0,
      unattended_percentage: 0,
    },
    presences: {
      data: [
        {
          id: 0,
          week: 0,
          classroom_name: "",
          presence_date: "",
          presence_date_formatted: "",
          time_start: "",
          time_end: "",
          day: "",
          room: "",
          attendance_status: 0,
          attendance_status_label: "",
          is_enabled: 0,
          is_enabled_label: "",
          qr_is_generated: 0,
        },
      ],
    },
  });

  useEffect(() => {
    const fetchPresences = async () => {
      try {
        const responseClassroomPresence = await getClassroomPresence2(
          Number(classroomId),
        );
        setPresencesData(responseClassroomPresence.data);
      } catch (error) {
        setError(error.message);
      }
      setIsLoading(false);
    };
    fetchPresences();
  }, [classroomId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue1 border-solid"></div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  // Helper to get badge style based on attendance status
  const getBadgeStyle = (status) => {
    if (status === 5) return "bg-[#ECFDF5] text-[#065F46]"; // Hadir
    if (status === 7) return "bg-[#FEF2F2] text-[#991B1B]"; // Tidak Hadir
    if (status === 3) return "bg-[#FFFBEB] text-[#78350F]"; // Izin
    return "bg-[#F0F5FE] text-[#1B2F6E]";
  };

  const getBadgeText = (status, label) => {
    if (status === 5) return "Hadir";
    if (status === 7) return "Tidak Hadir";
    if (status === 3) return "Izin";
    return label || "Aktif";
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-5 gap-4 animate-fadeIn">
      {/* Persentase Kehadiran */}
      <div className="col-span-2 order-1 lg:order-2">
        <div className="">
          <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
                stroke="white"
                strokeWidth="1.66667"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            Persentase Kehadiran
          </h3>
          <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
            <AttendanceChart
              data={[
                presencesData.statistic.attended,
                presencesData.statistic.absent,
                presencesData.statistic.unattended,
              ]}
              labels={attendanceData.labels}
              colors={attendanceData.colors}
            />
          </div>
        </div>
      </div>
      {/* Kehadiran List */}
      <div className="col-span-1 order-2 lg:order-1 lg:col-span-3 flex flex-col gap-2">
        {presencesData.presences?.data.map((presence, index) => (
          <div
            key={index}
            className="w-full flex items-center justify-between p-5 border border-gray-200 rounded-xl hover:border-[#BFCFFD] transition-colors duration-200"
          >
            <div>
              <p className="text-[13px] font-medium text-gray-800">
                Pertemuan ke-{presence.week}
              </p>
              <p className="text-[12px] text-gray-400 mt-0.5">
                {presence.presence_date_formatted} &nbsp;|&nbsp; {presence.time_start} – {presence.time_end} WIB
              </p>
            </div>
            <span className={`text-[11.5px] font-medium px-3 py-1.5 rounded-full ${getBadgeStyle(presence.attendance_status)}`}>
              {getBadgeText(presence.attendance_status, presence.attendance_status_label)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StudentClassroomAttendance;
