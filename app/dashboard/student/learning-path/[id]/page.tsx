"use client";
import {
  getPresences,
  getStudentClassroomDetail,
} from "@/app/api/student/dashboard";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { formatDate } from "@/app/lib/formatDate";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import Cookies from "js-cookie";
import Button from "@/app/component/general/Button";
import splitTextByURL from "@/app/lib/validUrl";
import { timeNow } from "@/app/lib/timeNow";
import AttendanceChart from "@/app/component/general/AttendanceChart";

const StudentClassroomPage = () => {
  const url = usePathname();
  const parts = url.split("/");
  const idClassroom = parts[parts.length - 1];

  Cookies.set("current_classroom_id", idClassroom);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const coursePercent = {
    data: [70, 30],
  };

  useEffect(() => {
    try {
      const fetchData = async () => {};

      fetchData();
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  }, [idClassroom]);

  const today = timeNow();

  const dataBreadcrumb = [
    { text: "Learning Path" },
    { text: `Web Development` },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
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

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        {/* Terakhir Dipelajari */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[#1E3A8A]">Terakhir Dipelajari</h3>
          <div className="flex flex-row justify-between p-5 border rounded-[8px]">
            <div className="flex flex-row gap-2">
              <svg
                className="aspect-square rounded-[6px] overflow-hidden"
                width="91"
                height="84"
                viewBox="0 0 91 84"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="91" height="84" fill="#DEDFE1" />
              </svg>
              <div className="flex flex-col justify-between">
                <div className="flex flex-col gap-2 font-semibold">
                  <p className="text-sm text-[#1E3A8A]">Materi 3</p>
                  <p className="text-sm">Pengenalan Web Development</p>
                </div>
                <span className="h-1 bg-[#1E3A8A]"></span>
              </div>
            </div>
            <div className="flex items-center">
              <button className="text-sm bg-[#1E3A8A] text-white px-4 py-2 rounded-[6px]">
                Lanjut Belajar
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Kursus */}
          <div className="col-span-3 flex flex-col gap-2">
            <h3 className="text-[#1E3A8A]">Kursus</h3>
            <div className="flex flex-col gap-2">
              {/* Kursus Item */}
              <div className="flex flex-row justify-between p-5 border rounded-[8px]">
                <div className="flex flex-row gap-2">
                  <svg
                    className="aspect-square rounded-[6px] overflow-hidden"
                    width="91"
                    height="84"
                    viewBox="0 0 91 84"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="91" height="84" fill="#DEDFE1" />
                  </svg>
                  <div className="flex flex-col justify-between">
                    <div className="flex flex-col gap-2 font-semibold">
                      <p className="text-sm text-[#1E3A8A]">Materi 3</p>
                      <p className="text-sm">Pengenalan Web Development</p>
                    </div>
                    <span className="h-1 bg-[#1E3A8A]"></span>
                  </div>
                </div>
                <div className="flex items-center">
                  <AttendanceChart
                    data={[75, 25]}
                    height={75}
                    showLegend={false}
                    valueFontSize="16px"
                    labelFontSize="12px"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-4">
            {/* Overview */}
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
                    d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
                    stroke="white"
                    stroke-width="1.66667"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                Overview
              </h3>
              <div className="flex flex-col gap-2 p-4 border rounded-[12px] rounded-tl-[0px]">
                <p className="text-xs">
                  <span className="font-light">Author: </span>
                  <span className="text-[#1E3A8A]">Tim Bengkel Koding</span>
                </p>
                <h3 className="font-bold text-xl">Web Development</h3>
                <div className="flex flex-row gap-2">
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-xs py-1 px-3 rounded-full">
                    HTML
                  </span>
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-xs py-1 px-3 rounded-full">
                    Bootstrap
                  </span>
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-xs py-1 px-3 rounded-full">
                    PHP
                  </span>
                </div>
                <p className="text-sm">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
                  sodales Lorem ipsum dolor sit amet, consectetur adipiscing
                  elit. Duis sodales.
                </p>
                <div className="flex flex-col gap-2">
                  <p className="font-semibold text-sm">
                    Kursus ini memiliki 4 Tahapan
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <div className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold w-4 h-4 p-auto flex justify-center items-center text-[11px] rounded-full">
                        1
                      </div>
                    </li>
                    <li>
                      <div className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold w-4 h-4 p-auto flex justify-center items-center text-[11px] rounded-full">
                        2
                      </div>
                    </li>
                    <li>
                      <div className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold w-4 h-4 p-auto flex justify-center items-center text-[11px] rounded-full">
                        3
                      </div>
                    </li>
                    <li>
                      <div className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold w-4 h-4 p-auto flex justify-center items-center text-[11px] rounded-full">
                        4
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            {/* Forum Diskusi */}
            <div>
              <button className="text-sm bg-[#1E3A8A] text-white px-4 py-2 rounded-[6px]">
                Forum Diskusi
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;
