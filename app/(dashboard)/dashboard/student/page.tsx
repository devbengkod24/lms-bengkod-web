"use client";
import StudentDashboardEventSlider from "@/app/(dashboard)/dashboard/student/_components/StudentDashboardEventSlider";
import React, { useEffect, useState } from "react";
import Stats from "./_components/Stats";
import LastStudy from "./_components/LastStudy";
import Assignments from "./_components/Assignments";
import Informations from "./_components/Informations";
import Banner from "./_components/Banner";
import { getStudentDashboardV3 } from "@/app/api/student/dashboard";

const StudentPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getStudentDashboardV3();
        setDashboardData(response.data);
      } catch (err: any) {
        console.error("Error fetching dashboard:", err);
        setError(err?.message || "Gagal memuat dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (error) {
    return <p className="text-red-500 p-4">{error}</p>;
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="w-full h-48 bg-neutral5 animate-pulse rounded-lg" />
        <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
          <div className="w-full lg:w-2/3 flex flex-col gap-4">
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
              <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
              <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
              <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
            </div>
            <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "192px" }} />
            <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "192px" }} />
          </div>
          <div className="w-full lg:w-1/3 flex flex-col gap-4">
            <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "300px" }} />
            <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "400px" }} />
          </div>
        </div>
      </div>
    );
  }

  const statistics = dashboardData?.statistics ?? null;
  const classrooms = dashboardData?.classrooms?.data ?? [];
  const assignments = dashboardData?.assignments ?? { classroom_assignments: { data: [] }, course_assignments: { data: [] } };
  const lastStudys = dashboardData?.last_study_courses?.data ?? [];
  const informations = dashboardData?.informations ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Banner onLoadStart={() => {}} onLoadEnd={() => {}} />

      <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
        <div className="w-full lg:w-2/3 flex flex-col gap-4">
          <Stats statistics={statistics} />
          <Assignments
            classroomAssignments={assignments.classroom_assignments?.data ?? []}
            courseAssignments={assignments.course_assignments?.data ?? []}
          />
          <StudentDashboardEventSlider onLoadStart={() => {}} onLoadEnd={() => {}} />
        </div>

        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          <LastStudy lastStudys={lastStudys} />
          <Informations informations={informations} classrooms={classrooms} />
        </div>
      </div>
    </div>
  );
};

export default StudentPage;
