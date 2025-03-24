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

const StudentClassroomPage = () => {
  const url = usePathname();
  const parts = url.split("/");
  const idClassroom = parts[parts.length - 1];

  Cookies.set("current_classroom_id", idClassroom);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [classroom, setClassroom] = useState({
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
    start_date_formatted: "",
    period: "",
    lecture: {
      name: "",
      npp: "",
      image: "",
    },
    class_informations: [
      {
        id: 0,
        title: "",
        description: "",
      },
    ],
    courses: [
      {
        id: 0,
        first_article_id: 0,
        title: "0",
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
          score: 0,
          is_submitted: false,
          submitted_at: "",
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

  const [presences, setPresences] = useState({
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
      meta: {
        status_code: 0,
        success: false,
        message: "",
      },
    },
  });

  useEffect(() => {
    try {
      const fetchData = async () => {
        // Get Detail Classroom
        const responseClassroom = await getStudentClassroomDetail(idClassroom);
        setClassroom(responseClassroom.data);

        // Get Presences
        const responsePresences = await getPresences(Number(idClassroom));
        setPresences(responsePresences.data);
      };

      fetchData();
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  }, [idClassroom]);
  const [showAllPresence, setShowAllPresence] = useState(false);
  // Show first 3 Presences if 'showAllPresence' is false, otherwise show all
  const visiblePresences = showAllPresence
    ? presences.presences.data
    : presences.presences.data.slice(0, 3);

  const [showAllAssignment, setShowAllAssignment] = useState(false);
  // Show first 3 assignments if 'showAllAssignment' is false, otherwise show all
  const visibleAssignments = showAllAssignment
    ? classroom.assignments
    : classroom.assignments.slice(0, 3);

  // Chart Statistik Log Kehadiran
  const chartOptions: ApexCharts.ApexOptions = {
    series: [
      presences.statistic.attended,
      presences.statistic.absent,
      presences.statistic.unattended,
    ],
    labels: ["Hadir", "Izin", "Tidak Hadir"],
    colors: ["#3B82F6", "#dddddd", "#000000"],
    dataLabels: {
      enabled: false,
    },
    chart: {
      animations: {
        enabled: false,
      },
      foreColor: "#333",
      fontFamily: "Roboto",
      height: 50,
      id: "leQPC",
      stackOnlyBar: true,
      toolbar: {
        show: false,
      },
      type: "donut",
      width: 300,
    },
    plotOptions: {
      line: {
        isSlopeChart: false,
      },
      pie: {
        donut: {
          size: "50%",
          labels: {
            name: {},
            value: {},
            total: {},
          },
        },
      },
    },
    fill: {
      opacity: 1,
    },
    grid: {
      padding: {
        right: 0,
        bottom: 0,
        left: 0,
      },
    },
    legend: {
      show: false,
    },
  };

  // Get status presence style
  const getStatusColor = (attendance_status: number): string => {
    switch (attendance_status) {
      case 1:
        return "bg-gray-100 border-gray-500 text-gray-500";
      case 5:
        return "bg-green-100 border-green-500 text-green-500";
      case 6:
        return "bg-orange-100 border-orange-500 text-orange-500";
      case 7:
        return "bg-red-100 border-red-500 text-red-500";
      default:
        return ""; // Default classes if none of the cases match
    }
  };

  // Close Open for Informasi Kelas
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const today = timeNow();

  const dataBreadcrumb = [
    { text: "Kelas", href: "/dashboard/student" },
    { text: `Bengkel Koding` },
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
        <h2 className="text-2xl">Pilihan Learning Path</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* card */}
          <div className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-[#3554FE] to-[#69B8FC] text-white">
            <div className="absolute top-0 right-0 p-3 bg-[#FFCC00] rounded-bl-[13px]">
              <svg
                width="18"
                height="16"
                viewBox="0 0 18 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.84197 3.141L5.10976 5.31952L8.36664 0.760187C8.43862 0.659329 8.53364 0.577118 8.64379 0.520396C8.75395 0.463674 8.87607 0.434082 8.99997 0.434082C9.12388 0.434082 9.24599 0.463674 9.35615 0.520396C9.46631 0.577118 9.56133 0.659329 9.6333 0.760187L12.8902 5.31952L16.158 3.141C16.2816 3.05872 16.4263 3.01356 16.5748 3.01086C16.7233 3.00816 16.8695 3.04803 16.9961 3.12577C17.1227 3.2035 17.2244 3.31584 17.2891 3.44952C17.3539 3.5832 17.379 3.73263 17.3616 3.88014L16.0833 14.7471C16.061 14.9363 15.97 15.1108 15.8276 15.2375C15.6852 15.3641 15.5012 15.4341 15.3107 15.4341H2.68926C2.49869 15.4341 2.31476 15.3641 2.17235 15.2375C2.02994 15.1108 1.93896 14.9363 1.91667 14.7471L0.638341 3.87936C0.621068 3.73191 0.646343 3.58259 0.711182 3.44904C0.77602 3.31549 0.877716 3.20327 1.00426 3.12564C1.13081 3.04801 1.27693 3.00821 1.42536 3.01093C1.5738 3.01365 1.71836 3.05878 1.84197 3.141ZM8.99997 10.7658C9.41267 10.7658 9.80847 10.6019 10.1003 10.3101C10.3921 10.0182 10.5561 9.62244 10.5561 9.20974C10.5561 8.79704 10.3921 8.40124 10.1003 8.10942C9.80847 7.81759 9.41267 7.65365 8.99997 7.65365C8.58727 7.65365 8.19148 7.81759 7.89965 8.10942C7.60783 8.40124 7.44388 8.79704 7.44388 9.20974C7.44388 9.62244 7.60783 10.0182 7.89965 10.3101C8.19148 10.6019 8.58727 10.7658 8.99997 10.7658Z"
                  fill="white"
                />
              </svg>
            </div>
            <h3 className="w-[200px] text-xl">Website Development</h3>
            <span className="text-sm font-light">5 Kursus</span>
            <div className="ml-auto">
              <svg
                width="47"
                height="48"
                viewBox="0 0 47 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.4634 47.25C36.2884 47.25 46.7134 36.825 46.7134 24C46.7134 11.175 36.2884 0.75 23.4634 0.75C10.6384 0.75 0.213379 11.175 0.213379 24C0.213379 36.825 10.6384 47.25 23.4634 47.25ZM5.46338 33.2625L14.9134 33.1875C15.9634 36.975 17.7259 40.65 20.1259 43.95C13.7134 42.9 8.35088 38.8125 5.46338 33.2625ZM17.3134 17.625H29.0884C29.9509 21.75 29.9509 25.9875 29.1634 30.1125L17.3134 30.1875C16.4509 26.025 16.4509 21.75 17.3134 17.625ZM23.2009 43.0875C20.8384 40.05 19.1134 36.7125 18.0634 33.1875L28.3759 33.1125C27.2884 36.6375 25.5634 40.0125 23.2009 43.0875ZM26.2009 44.0625C28.6759 40.6875 30.4384 36.975 31.4884 33.075L41.5759 33C38.6509 38.8875 32.9509 43.125 26.2009 44.0625ZM43.7134 24C43.7134 26.1 43.3759 28.125 42.8134 30L32.2009 30.075C32.9509 25.95 32.9134 21.75 32.1259 17.625H42.6634C43.3384 19.6125 43.7134 21.7875 43.7134 24ZM41.3884 14.625H31.4134C30.3259 10.875 28.6009 7.2375 26.2009 3.9375C32.8384 4.8375 38.4259 8.925 41.3884 14.625ZM28.3009 14.625H18.1009C19.1884 11.175 20.8759 7.9125 23.2009 4.9125C25.5259 7.9125 27.2134 11.175 28.3009 14.625ZM20.1259 4.05C17.7634 7.3125 16.0384 10.875 14.9884 14.625H5.53838C8.42588 9.1125 13.7509 5.1 20.1259 4.05ZM14.2759 17.625C13.4884 21.7875 13.4884 26.025 14.2384 30.1875L4.22588 30.2625C3.55088 28.275 3.21338 26.175 3.21338 24C3.21338 21.7875 3.58838 19.6125 4.26338 17.625H14.2759Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>
          {/* card */}
          <div className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-[#3554FE] to-[#69B8FC] text-white">
            <div className="absolute top-0 right-0 p-3 bg-[#FFCC00] rounded-bl-[13px]">
              <svg
                width="18"
                height="16"
                viewBox="0 0 18 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.84197 3.141L5.10976 5.31952L8.36664 0.760187C8.43862 0.659329 8.53364 0.577118 8.64379 0.520396C8.75395 0.463674 8.87607 0.434082 8.99997 0.434082C9.12388 0.434082 9.24599 0.463674 9.35615 0.520396C9.46631 0.577118 9.56133 0.659329 9.6333 0.760187L12.8902 5.31952L16.158 3.141C16.2816 3.05872 16.4263 3.01356 16.5748 3.01086C16.7233 3.00816 16.8695 3.04803 16.9961 3.12577C17.1227 3.2035 17.2244 3.31584 17.2891 3.44952C17.3539 3.5832 17.379 3.73263 17.3616 3.88014L16.0833 14.7471C16.061 14.9363 15.97 15.1108 15.8276 15.2375C15.6852 15.3641 15.5012 15.4341 15.3107 15.4341H2.68926C2.49869 15.4341 2.31476 15.3641 2.17235 15.2375C2.02994 15.1108 1.93896 14.9363 1.91667 14.7471L0.638341 3.87936C0.621068 3.73191 0.646343 3.58259 0.711182 3.44904C0.77602 3.31549 0.877716 3.20327 1.00426 3.12564C1.13081 3.04801 1.27693 3.00821 1.42536 3.01093C1.5738 3.01365 1.71836 3.05878 1.84197 3.141ZM8.99997 10.7658C9.41267 10.7658 9.80847 10.6019 10.1003 10.3101C10.3921 10.0182 10.5561 9.62244 10.5561 9.20974C10.5561 8.79704 10.3921 8.40124 10.1003 8.10942C9.80847 7.81759 9.41267 7.65365 8.99997 7.65365C8.58727 7.65365 8.19148 7.81759 7.89965 8.10942C7.60783 8.40124 7.44388 8.79704 7.44388 9.20974C7.44388 9.62244 7.60783 10.0182 7.89965 10.3101C8.19148 10.6019 8.58727 10.7658 8.99997 10.7658Z"
                  fill="white"
                />
              </svg>
            </div>
            <h3 className="w-[200px] text-xl">Website Development</h3>
            <span className="text-sm font-light">5 Kursus</span>
            <div className="ml-auto">
              <svg
                width="47"
                height="48"
                viewBox="0 0 47 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.4634 47.25C36.2884 47.25 46.7134 36.825 46.7134 24C46.7134 11.175 36.2884 0.75 23.4634 0.75C10.6384 0.75 0.213379 11.175 0.213379 24C0.213379 36.825 10.6384 47.25 23.4634 47.25ZM5.46338 33.2625L14.9134 33.1875C15.9634 36.975 17.7259 40.65 20.1259 43.95C13.7134 42.9 8.35088 38.8125 5.46338 33.2625ZM17.3134 17.625H29.0884C29.9509 21.75 29.9509 25.9875 29.1634 30.1125L17.3134 30.1875C16.4509 26.025 16.4509 21.75 17.3134 17.625ZM23.2009 43.0875C20.8384 40.05 19.1134 36.7125 18.0634 33.1875L28.3759 33.1125C27.2884 36.6375 25.5634 40.0125 23.2009 43.0875ZM26.2009 44.0625C28.6759 40.6875 30.4384 36.975 31.4884 33.075L41.5759 33C38.6509 38.8875 32.9509 43.125 26.2009 44.0625ZM43.7134 24C43.7134 26.1 43.3759 28.125 42.8134 30L32.2009 30.075C32.9509 25.95 32.9134 21.75 32.1259 17.625H42.6634C43.3384 19.6125 43.7134 21.7875 43.7134 24ZM41.3884 14.625H31.4134C30.3259 10.875 28.6009 7.2375 26.2009 3.9375C32.8384 4.8375 38.4259 8.925 41.3884 14.625ZM28.3009 14.625H18.1009C19.1884 11.175 20.8759 7.9125 23.2009 4.9125C25.5259 7.9125 27.2134 11.175 28.3009 14.625ZM20.1259 4.05C17.7634 7.3125 16.0384 10.875 14.9884 14.625H5.53838C8.42588 9.1125 13.7509 5.1 20.1259 4.05ZM14.2759 17.625C13.4884 21.7875 13.4884 26.025 14.2384 30.1875L4.22588 30.2625C3.55088 28.275 3.21338 26.175 3.21338 24C3.21338 21.7875 3.58838 19.6125 4.26338 17.625H14.2759Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>
          {/* card */}
          <div className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-[#3554FE] to-[#69B8FC] text-white">
            <div className="absolute top-0 right-0 p-3 bg-[#FFCC00] rounded-bl-[13px]">
              <svg
                width="18"
                height="16"
                viewBox="0 0 18 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.84197 3.141L5.10976 5.31952L8.36664 0.760187C8.43862 0.659329 8.53364 0.577118 8.64379 0.520396C8.75395 0.463674 8.87607 0.434082 8.99997 0.434082C9.12388 0.434082 9.24599 0.463674 9.35615 0.520396C9.46631 0.577118 9.56133 0.659329 9.6333 0.760187L12.8902 5.31952L16.158 3.141C16.2816 3.05872 16.4263 3.01356 16.5748 3.01086C16.7233 3.00816 16.8695 3.04803 16.9961 3.12577C17.1227 3.2035 17.2244 3.31584 17.2891 3.44952C17.3539 3.5832 17.379 3.73263 17.3616 3.88014L16.0833 14.7471C16.061 14.9363 15.97 15.1108 15.8276 15.2375C15.6852 15.3641 15.5012 15.4341 15.3107 15.4341H2.68926C2.49869 15.4341 2.31476 15.3641 2.17235 15.2375C2.02994 15.1108 1.93896 14.9363 1.91667 14.7471L0.638341 3.87936C0.621068 3.73191 0.646343 3.58259 0.711182 3.44904C0.77602 3.31549 0.877716 3.20327 1.00426 3.12564C1.13081 3.04801 1.27693 3.00821 1.42536 3.01093C1.5738 3.01365 1.71836 3.05878 1.84197 3.141ZM8.99997 10.7658C9.41267 10.7658 9.80847 10.6019 10.1003 10.3101C10.3921 10.0182 10.5561 9.62244 10.5561 9.20974C10.5561 8.79704 10.3921 8.40124 10.1003 8.10942C9.80847 7.81759 9.41267 7.65365 8.99997 7.65365C8.58727 7.65365 8.19148 7.81759 7.89965 8.10942C7.60783 8.40124 7.44388 8.79704 7.44388 9.20974C7.44388 9.62244 7.60783 10.0182 7.89965 10.3101C8.19148 10.6019 8.58727 10.7658 8.99997 10.7658Z"
                  fill="white"
                />
              </svg>
            </div>
            <h3 className="w-[200px] text-xl">Website Development</h3>
            <span className="text-sm font-light">5 Kursus</span>
            <div className="ml-auto">
              <svg
                width="47"
                height="48"
                viewBox="0 0 47 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.4634 47.25C36.2884 47.25 46.7134 36.825 46.7134 24C46.7134 11.175 36.2884 0.75 23.4634 0.75C10.6384 0.75 0.213379 11.175 0.213379 24C0.213379 36.825 10.6384 47.25 23.4634 47.25ZM5.46338 33.2625L14.9134 33.1875C15.9634 36.975 17.7259 40.65 20.1259 43.95C13.7134 42.9 8.35088 38.8125 5.46338 33.2625ZM17.3134 17.625H29.0884C29.9509 21.75 29.9509 25.9875 29.1634 30.1125L17.3134 30.1875C16.4509 26.025 16.4509 21.75 17.3134 17.625ZM23.2009 43.0875C20.8384 40.05 19.1134 36.7125 18.0634 33.1875L28.3759 33.1125C27.2884 36.6375 25.5634 40.0125 23.2009 43.0875ZM26.2009 44.0625C28.6759 40.6875 30.4384 36.975 31.4884 33.075L41.5759 33C38.6509 38.8875 32.9509 43.125 26.2009 44.0625ZM43.7134 24C43.7134 26.1 43.3759 28.125 42.8134 30L32.2009 30.075C32.9509 25.95 32.9134 21.75 32.1259 17.625H42.6634C43.3384 19.6125 43.7134 21.7875 43.7134 24ZM41.3884 14.625H31.4134C30.3259 10.875 28.6009 7.2375 26.2009 3.9375C32.8384 4.8375 38.4259 8.925 41.3884 14.625ZM28.3009 14.625H18.1009C19.1884 11.175 20.8759 7.9125 23.2009 4.9125C25.5259 7.9125 27.2134 11.175 28.3009 14.625ZM20.1259 4.05C17.7634 7.3125 16.0384 10.875 14.9884 14.625H5.53838C8.42588 9.1125 13.7509 5.1 20.1259 4.05ZM14.2759 17.625C13.4884 21.7875 13.4884 26.025 14.2384 30.1875L4.22588 30.2625C3.55088 28.275 3.21338 26.175 3.21338 24C3.21338 21.7875 3.58838 19.6125 4.26338 17.625H14.2759Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>
          {/* card */}
          <div className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-[#3554FE] to-[#69B8FC] text-white">
            <div className="absolute top-0 right-0 p-3 bg-[#FFCC00] rounded-bl-[13px]">
              <svg
                width="18"
                height="16"
                viewBox="0 0 18 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.84197 3.141L5.10976 5.31952L8.36664 0.760187C8.43862 0.659329 8.53364 0.577118 8.64379 0.520396C8.75395 0.463674 8.87607 0.434082 8.99997 0.434082C9.12388 0.434082 9.24599 0.463674 9.35615 0.520396C9.46631 0.577118 9.56133 0.659329 9.6333 0.760187L12.8902 5.31952L16.158 3.141C16.2816 3.05872 16.4263 3.01356 16.5748 3.01086C16.7233 3.00816 16.8695 3.04803 16.9961 3.12577C17.1227 3.2035 17.2244 3.31584 17.2891 3.44952C17.3539 3.5832 17.379 3.73263 17.3616 3.88014L16.0833 14.7471C16.061 14.9363 15.97 15.1108 15.8276 15.2375C15.6852 15.3641 15.5012 15.4341 15.3107 15.4341H2.68926C2.49869 15.4341 2.31476 15.3641 2.17235 15.2375C2.02994 15.1108 1.93896 14.9363 1.91667 14.7471L0.638341 3.87936C0.621068 3.73191 0.646343 3.58259 0.711182 3.44904C0.77602 3.31549 0.877716 3.20327 1.00426 3.12564C1.13081 3.04801 1.27693 3.00821 1.42536 3.01093C1.5738 3.01365 1.71836 3.05878 1.84197 3.141ZM8.99997 10.7658C9.41267 10.7658 9.80847 10.6019 10.1003 10.3101C10.3921 10.0182 10.5561 9.62244 10.5561 9.20974C10.5561 8.79704 10.3921 8.40124 10.1003 8.10942C9.80847 7.81759 9.41267 7.65365 8.99997 7.65365C8.58727 7.65365 8.19148 7.81759 7.89965 8.10942C7.60783 8.40124 7.44388 8.79704 7.44388 9.20974C7.44388 9.62244 7.60783 10.0182 7.89965 10.3101C8.19148 10.6019 8.58727 10.7658 8.99997 10.7658Z"
                  fill="white"
                />
              </svg>
            </div>
            <h3 className="w-[200px] text-xl">Website Development</h3>
            <span className="text-sm font-light">5 Kursus</span>
            <div className="ml-auto">
              <svg
                width="47"
                height="48"
                viewBox="0 0 47 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.4634 47.25C36.2884 47.25 46.7134 36.825 46.7134 24C46.7134 11.175 36.2884 0.75 23.4634 0.75C10.6384 0.75 0.213379 11.175 0.213379 24C0.213379 36.825 10.6384 47.25 23.4634 47.25ZM5.46338 33.2625L14.9134 33.1875C15.9634 36.975 17.7259 40.65 20.1259 43.95C13.7134 42.9 8.35088 38.8125 5.46338 33.2625ZM17.3134 17.625H29.0884C29.9509 21.75 29.9509 25.9875 29.1634 30.1125L17.3134 30.1875C16.4509 26.025 16.4509 21.75 17.3134 17.625ZM23.2009 43.0875C20.8384 40.05 19.1134 36.7125 18.0634 33.1875L28.3759 33.1125C27.2884 36.6375 25.5634 40.0125 23.2009 43.0875ZM26.2009 44.0625C28.6759 40.6875 30.4384 36.975 31.4884 33.075L41.5759 33C38.6509 38.8875 32.9509 43.125 26.2009 44.0625ZM43.7134 24C43.7134 26.1 43.3759 28.125 42.8134 30L32.2009 30.075C32.9509 25.95 32.9134 21.75 32.1259 17.625H42.6634C43.3384 19.6125 43.7134 21.7875 43.7134 24ZM41.3884 14.625H31.4134C30.3259 10.875 28.6009 7.2375 26.2009 3.9375C32.8384 4.8375 38.4259 8.925 41.3884 14.625ZM28.3009 14.625H18.1009C19.1884 11.175 20.8759 7.9125 23.2009 4.9125C25.5259 7.9125 27.2134 11.175 28.3009 14.625ZM20.1259 4.05C17.7634 7.3125 16.0384 10.875 14.9884 14.625H5.53838C8.42588 9.1125 13.7509 5.1 20.1259 4.05ZM14.2759 17.625C13.4884 21.7875 13.4884 26.025 14.2384 30.1875L4.22588 30.2625C3.55088 28.275 3.21338 26.175 3.21338 24C3.21338 21.7875 3.58838 19.6125 4.26338 17.625H14.2759Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;
