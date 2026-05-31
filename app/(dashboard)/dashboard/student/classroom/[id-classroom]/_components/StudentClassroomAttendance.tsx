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
      <div className="col-span-1 order-2 lg:order-1 lg:col-span-3 flex flex-col gap-4">
        {/* Kehadiran List item */}
        {presencesData.presences?.data.map((presence, index) => (
          <div
            key={index}
            className="w-full flex flex-row justify-between border p-4 rounded-[12px] transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="flex flex-row gap-2 w-3/4">
              <div className="flex flex-col gap-2">
                <div className="flex flex-row gap-2 items-center font-bold">
                  <p>Pertemuan ke-{presence.week}</p>
                </div>
                <p className="text-md">
                  {presence.presence_date_formatted} | {presence.time_start} -{" "}
                  {presence.time_end} WIB
                </p>
                <div className="flex flex-row gap-1 items-center rounded-[6px] text-sm">
                  <span
                    className={`
                  px-4 rounded-full text-sm 
                  ${
                    presence.attendance_status === 5
                      ? "bg-[#2BAB1A]/15 text-[#2BAB1A]"
                      : presence.attendance_status === 7
                        ? "bg-[#ED3E3E]/15 text-[#ED3E3E]"
                        : presence.attendance_status === 3
                          ? "bg-[#FFC150]/15 text-[#FFC150]"
                          : "bg-[#888888]/15 text-[#888888]"
                  }
                  `}
                  >
                    {presence.attendance_status_label}
                  </span>
                </div>
              </div>
            </div>
            <div className="w-1/4 flex flex-col justify-end items-end">
              {presence.attendance_status === 1 &&
                presence.presence_date ===
                  new Date().toISOString().split("T")[0] && (
                  <button className="py-1 px-4 bg-[#FFC150] text-white rounded-[8px] transition-transform duration-300 hover:scale-105 active:scale-95">
                    Ajukan Izin
                  </button>
                )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StudentClassroomAttendance;
