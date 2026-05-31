"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { useParams } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import { getClassroomDetail2 } from "@/app/api/student/course";
import StudentClassroomAssignment from "@/app/(dashboard)/dashboard/student/classroom/[id-classroom]/_components/StudentClassroomAssignment";
import StudentClassroomAttendance from "@/app/(dashboard)/dashboard/student/classroom/[id-classroom]/_components/StudentClassroomAttendance";
import StudentClassroomAnnouncement from "@/app/(dashboard)/dashboard/student/classroom/[id-classroom]/_components/StudentClassroomAnnouncement";
import StudentClassroomParticipant from "@/app/(dashboard)/dashboard/student/classroom/[id-classroom]/_components/StudentClassroomParticipant";
import StudentClassroomGrades from "@/app/(dashboard)/dashboard/student/classroom/[id-classroom]/_components/StudentClassroomGrades";

const StudentClassroomPage = () => {
  const params = useParams<{ "id-classroom": string }>();
  const classroomId = params["id-classroom"];

  const dataBreadcrumb = [{ text: "Kelas" }, { text: `Bengkel Koding` }];

  const sections = [
    { id: "Tugas", label: "Tugas" },
    { id: "Kehadiran", label: "Kehadiran" },
    { id: "Pengumuman", label: "Pengumuman" },
    { id: "Partisipan", label: "Partisipan" },
  ];

  Cookies.set("current_classroom_id", classroomId);

  // State ---------------------------

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeSection, setActiveSection] = useState("Tugas");

  const [classroomData, setClassroomData] = useState({
    id: 0,
    name: "",
    description: "",
    time_start: "",
    time_end: "",
    day: "",
    room: "",
    task_percent: "",
    uts_percent: "",
    uas_percent: "",
    start_date: "",
    period: "",
    lecture: {
      name: "",
      npp: "",
      image: "",
    },
    class_informations: [],
    courses: [
      {
        id: 0,
        first_article_id: 0,
        title: "",
        image: "",
        author: "",
        brief_description: "",
      },
    ],
    assignments: [
      {
        id: 0,
        title: "",
        description: "",
        start_time: "",
        deadline: "",
        is_uploaded: false,
        tasks: {
          id: 0,
          score: null,
          is_submitted: false,
        },
      },
    ],
    assistants: [
      {
        id: 0,
        name: "",
        nim: "",
        image: "",
      },
    ],
    students: [
      {
        id: 0,
        name: "",
        nim: "",
        image: "",
      },
    ],
  });

  // fetch and effect
  const fetchData = useCallback(async () => {
    try {
      const responseClassroomDetail = await getClassroomDetail2(
        Number(classroomId)
      );
      setClassroomData(responseClassroomDetail.data);
    } catch (error) {
      setError(error.message);
    }
    setIsLoading(false);
  }, [classroomId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg lg:col-span-2" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <Breadcrumb items={dataBreadcrumb} />

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex lg:flex-row flex-col gap-2">
        <div className="lg:w-1/2 flex lg:flex-row flex-col gap-4">
          <div className="bg-[#ECF2FF] p-6 rounded-[12px] flex items-center justify-center">
            <svg
              width="80"
              height="60"
              viewBox="0 0 93 70"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M90.1409 24.7994L85.7718 22.3963L46.4496 0.550721H45.969C45.7012 0.437468 45.4232 0.349698 45.1389 0.288574H44.3088H43.5223C43.2238 0.349739 42.9314 0.43747 42.6485 0.550721H42.1679L2.84578 22.3963C2.17338 22.7774 1.6141 23.33 1.22498 23.9978C0.835872 24.6656 0.630859 25.4246 0.630859 26.1975C0.630859 26.9704 0.835872 27.7294 1.22498 28.3972C1.6141 29.0649 2.17338 29.6176 2.84578 29.9986L13.7249 36.028V56.7377C13.7249 60.214 15.1059 63.5479 17.564 66.006C20.0221 68.4641 23.356 69.845 26.8323 69.845H61.7853C65.2616 69.845 68.5955 68.4641 71.0536 66.006C73.5117 63.5479 74.8926 60.214 74.8926 56.7377V36.028L83.6309 31.1346V43.6303C83.6309 44.7891 84.0912 45.9004 84.9106 46.7197C85.7299 47.5391 86.8413 47.9994 88 47.9994C89.1588 47.9994 90.2701 47.5391 91.0895 46.7197C91.9088 45.9004 92.3691 44.7891 92.3691 43.6303V28.6005C92.3678 27.8263 92.1608 27.0664 91.7693 26.3985C91.3777 25.7306 90.8158 25.1787 90.1409 24.7994ZM66.1544 56.7377C66.1544 57.8964 65.6941 59.0077 64.8747 59.8271C64.0553 60.6465 62.944 61.1068 61.7853 61.1068H26.8323C25.6735 61.1068 24.5622 60.6465 23.7428 59.8271C22.9235 59.0077 22.4632 57.8964 22.4632 56.7377V40.8777L42.1679 51.8006L42.8233 52.0627H43.2165C43.5792 52.1084 43.9461 52.1084 44.3088 52.0627C44.6714 52.1084 45.0384 52.1084 45.4011 52.0627H45.7943C46.0262 52.0138 46.248 51.9251 46.4496 51.8006L66.1544 40.8777V56.7377ZM44.3088 43.0186L13.987 26.1538L44.3088 9.28897L74.6305 26.1538L44.3088 43.0186Z"
                fill="#1E3A8A"
              />
            </svg>
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <h2 className="text-xl font-semibold text-[#1E3A8A]">
              {classroomData.name}
            </h2>
            <div className="flex items-center gap-2 text-gray-600">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 2C8.13 2 5 5.13 5 9C5 13.17 9.42 18.92 11.24 21.11C11.64 21.59 12.37 21.59 12.77 21.11C14.58 18.92 19 13.17 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"
                  fill="currentColor"
                />
              </svg>
              <span>{classroomData.room}</span>
              <span>•</span>
              <span>{classroomData.day}</span>
              <span>•</span>
              <span>
                {new Date(classroomData.start_date).toLocaleDateString(
                  "id-ID",
                  {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </span>
            </div>
            <p className="text-sm text-gray-700 mt-1">
              {classroomData.description}
            </p>
            <div className="mt-2 flex items-center">
              <span className="text-sm font-medium bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded">
                {classroomData.period}
              </span>
            </div>
          </div>
        </div>
        <div className="lg:w-1/2">
          <StudentClassroomGrades classroomId={Number(classroomId)} />
        </div>
      </div>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <div className="flex gap-2 border-b overflow-x-auto scrollbar-hide">
          <div className="flex flex-nowrap">
            {sections.map((section) => (
              <button
                key={section.id}
                id={`section-${section.id}`}
                onClick={() => {
                  setActiveSection(section.id);
                  const button = document.getElementById(
                    `section-${section.id}`
                  );
                  if (button) {
                    button.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }
                }}
                className={`px-4 py-2 whitespace-nowrap 
          ${
            activeSection == section.id
              ? "border-b-2 border-b-[#1E3A8A] text-[#1E3A8A] font-semibold"
              : "text-gray-500 hover:text-[#1E3A8A]"
          }
          `}
              >
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tugas */}
        {activeSection == "Tugas" && (
          <StudentClassroomAssignment
            classroomId={classroomId}
            classroomData={classroomData}
          />
        )}

        {/* Kehadiran */}
        {activeSection == "Kehadiran" && (
          <StudentClassroomAttendance classroomId={Number(classroomId)} />
        )}

        {/* Pengumuman */}
        {activeSection == "Pengumuman" && (
          <StudentClassroomAnnouncement
            announcement={classroomData.class_informations}
          />
        )}

        {/* Partisipan */}
        {activeSection == "Partisipan" && (
          <StudentClassroomParticipant
            lecture={classroomData.lecture}
            assistants={classroomData.assistants}
            students={classroomData.students}
          />
        )}
      </div>
    </>
  );
};

export default StudentClassroomPage;
