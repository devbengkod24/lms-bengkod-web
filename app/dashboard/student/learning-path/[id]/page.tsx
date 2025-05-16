"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import AttendanceChart from "@/app/component/general/AttendanceChart";
import PaginationCustom from "@/app/component/general/PaginationCustom";
import {
  getAllPivotCoursesPathTaken,
  getDetailPathTaken,
} from "@/app/api/student/path";
import Link from "next/link";

const StudentClassroomPage = () => {
  const url = usePathname();
  const parts = url.split("/");
  const idPath = parts[parts.length - 1];

  const dataBreadcrumb = [
    { text: "Learning Path", href: "/dashboard/student/learning-path" },
    { text: `Web Development` },
  ];

  const coursePercent = {
    data: [70, 30],
    labels: ["Complete", "Incomplete"],
    colors: ["#1E3A8A", "#DEDFE1"],
  };

  const [detailPath, setDetailPath] = useState({
    id: 13,
    name: "Wafiq course",
    description: "wafiq course deskripsi",
    type_path: "premium",
    image:
      "https://bengkod-api.rayhanashlikh.my.id/storage/image-asset/2024/08/07/OTO6KNJ7Qqvh8SYrDpcZ.png",
    last_course: {
      id: 1,
      title: "Data Science Pemula",
      image:
        "https://bengkod-api.rayhanashlikh.my.id/storage/image-asset/ds-beginner.jpg",
      last_read_article: {
        id: 18,
        title: "Contoh Evaluasi Model",
      },
    },
    created_at: "2025-04-28 10:40:39",
    updated_at: "2025-04-28 10:40:39",
  });

  const [pivotCourses, setPivotCourses] = useState([
    {
      id: 9,
      title: "GW Courses",
      description: "GW Courses pokoknya",
      sort_order: 1,
      course: {
        id: 17,
        lecture: {
          lecture_id: 4,
          name: "DEFRI KURNIAWAN, M.Kom",
        },
        image:
          "https://bengkod-api.rayhanashlikh.my.id/storage/image-asset/2024/08/07/OTO6KNJ7Qqvh8SYrDpcZ.png",
        background_image:
          "https://bengkod-api.rayhanashlikh.my.id/storage/image-asset/2024/08/07/OTO6KNJ7Qqvh8SYrDpcZ.png",
        title: "Course Natagw",
        author: "GW",
        url_trailer: "https://adadeh/",
        brief_description: "Natagw Course",
        tools: "Kepercayaan masing masing",
        teaching_method: "ya gitu",
        level: "Sangat Expert",
        category: "yy",
        description: "Natagw Course Description",
        course_progress: 70,
        total_article: 5,
        last_article_id: 1,
      },
    },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDetailpath = async () => {
    try {
      const responseDetailPath = await getDetailPathTaken(Number(idPath));
      setDetailPath(responseDetailPath.data);
    } catch (error) {
      setError(error.message);
    }
  };

  const fetchPivotCourses = async () => {
    try {
      const responseCourse = await getAllPivotCoursesPathTaken(Number(idPath));
      setPivotCourses(responseCourse.data);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchDetailpath();
    fetchPivotCourses();

    setIsLoading(false);
  }, [idPath]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <Breadcrumb items={dataBreadcrumb} className="mb-2 md:mb-4" />

      <div className="p-3 md:p-4 lg:p-6 gap-x-2 md:gap-x-4 gap-y-3 md:gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        {/* Terakhir Dipelajari */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[#1E3A8A] text-base md:text-lg">
            Terakhir Dipelajari
          </h3>
          {detailPath.last_course ? (
            <div className="relative flex flex-col sm:flex-row justify-between p-3 md:p-5 border rounded-tl-[8px] rounded-tr-[8px]">
              <div className="flex flex-row gap-2 mb-3 sm:mb-0">
                <Image
                  src={detailPath.last_course.image}
                  alt="Course Image"
                  width={250}
                  height={250}
                  className="h-20 w-20 rounded-[6px] object-cover"
                />
                <div className="flex flex-col justify-between">
                  <div className="flex flex-col gap-1 md:gap-2 font-semibold">
                    <p className="text-sm md:text-md text-[#1E3A8A]">
                      {detailPath.last_course.last_read_article.title}
                    </p>
                    <p className="text-sm md:text-md">
                      {detailPath.last_course.title}
                    </p>
                  </div>
                  <span className="absolute left-0 bottom-0 h-1 w-full bg-[#1E3A8A]"></span>
                </div>
              </div>
              <div className="flex items-center">
                <Link
                  href={`/kursus/${detailPath.last_course.id}/artikel/${detailPath.last_course.last_read_article.id}`}
                  className="text-sm md:text-md bg-[#1E3A8A] text-white px-3 md:px-4 py-1.5 md:py-2 rounded-[6px] whitespace-nowrap"
                >
                  Lanjut Belajar
                </Link>
              </div>
            </div>
          ) : (
            <div></div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 md:gap-4">
          {/* Kursus */}
          <div className="lg:col-span-3 order-2 lg:order-1 flex flex-col gap-2">
            <h3 className="text-[#1E3A8A] text-base md:text-lg">Kursus</h3>
            <div className="flex flex-col gap-2">
              {/* Kursus Item */}
              {pivotCourses.map((item, index) => (
                <Link
                  key={index}
                  href={`/kursus/${item.course.id}/artikel/${item.course.last_article_id}`}
                  className="flex flex-col sm:flex-row justify-between p-2 lg:p-5 border rounded-[8px]"
                >
                  <div className="flex flex-row gap-2 w-full sm:w-3/4 mb-3 sm:mb-0">
                    <div className="w-1/4 max-w-[80px] flex-shrink-0">
                      <Image
                        src={item.course.image}
                        alt="Course Image"
                        width={250}
                        height={250}
                        className="h-20 w-20 rounded-[6px] object-cover"
                      />
                    </div>
                    <div className="w-3/4 flex flex-col gap-1 md:gap-2">
                      <p className="text-sm lg:text-md font-semibold">
                        {item.course.title}
                      </p>
                      <p className="text-sm lg:text-md">
                        {item.course.description.length > 35
                          ? `${item.course.description.substring(0, 35)}...`
                          : item.course.description}
                      </p>
                      <div className="flex flex-col lg:flex-row gap-2">
                        <div className="flex flex-wrap gap-1 overflow-hidden">
                          {item.course.tools.split(",").map((tool, index) => (
                            <span
                              key={index}
                              className="bg-[#FFC150]/25 text-[#1E3A8A] text-sm py-1 px-2 md:px-3 rounded-full inline-block"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                        <span className="flex flex-row gap-1 items-center text-sm whitespace-nowrap">
                          <svg
                            className="w-3.5 h-3.5 md:w-4 md:h-4"
                            viewBox="0 0 14 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M10.2142 3.74418L6.07259 7.88576C5.58011 8.37824 4.78164 8.37824 4.28916 7.88576C3.79565 7.39225 3.79684 6.59175 4.29181 6.0997L7.50349 2.90698L8.31005 2.10042C9.29141 1.11906 10.8825 1.11906 11.8639 2.10042C12.8452 3.08179 12.8452 4.67289 11.8639 5.65425L11.0694 6.44869L8.05857 9.45957C6.50111 11.0819 4.14117 11.3288 2.49115 9.74475C0.861331 8.18013 1.13758 5.8344 2.78549 4.18649L5.78451 1.18701"
                              stroke="black"
                              strokeWidth="1.16667"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {item.course.total_article} Artikel
                        </span>
                      </div>

                      {/* Progress bar for mobile */}
                      <div className="mt-2 block sm:hidden">
                        <div className="w-full">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-[#1E3A8A]">
                              Progress
                            </span>
                            <span className="text-sm font-medium text-[#1E3A8A]">
                              {item.course.course_progress}%
                            </span>
                          </div>
                          <div className="w-full bg-[#DEDFE1] rounded-full h-2.5">
                            <div
                              className="bg-[#1E3A8A] h-2.5 rounded-full"
                              style={{
                                width: `${item.course.course_progress}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart for desktop - hidden on mobile */}
                  <div className="hidden sm:flex sm:w-1/4 justify-center items-center">
                    <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 flex items-center justify-center">
                      <AttendanceChart
                        height={80}
                        place="right"
                        showLegend={false}
                        data={[
                          item.course.course_progress,
                          100 - item.course.course_progress,
                        ]}
                        labels={coursePercent.labels}
                        colors={coursePercent.colors}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-2 md:mt-4">
              <PaginationCustom
                totalPages={4}
                currentPage={1}
                setCurrentPage={(page: number): void => {
                  throw new Error("Function not implemented.");
                }}
              />
            </div>
          </div>
          <div className="lg:col-span-2 order-1 lg:order-2 flex flex-col gap-3 md:gap-4 mb-4 lg:mb-0">
            {/* Overview */}
            <div>
              <h3 className="inline-flex gap-1 md:gap-2 bg-blue1 text-white items-center py-1 px-3 md:px-6 text-md md:text-base rounded-t-[8px]">
                <svg
                  className="w-4 h-4 md:w-[18px] md:h-[18px]"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
                    stroke="white"
                    strokeWidth="1.66667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Overview
              </h3>

              <div className="flex flex-col gap-2 p-3 md:p-4 border rounded-[12px] rounded-tl-[0px]">
                <p className="text-sm">
                  <span className="font-light">Author: </span>
                  <span className="text-[#1E3A8A]">Tim Bengkel Koding</span>
                </p>
                <h3 className="font-bold text-lg md:text-xl">
                  {detailPath.name}
                </h3>
                <div className="flex flex-wrap gap-1 md:gap-2">
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-sm py-1 px-2 md:px-3 rounded-full">
                    HTML
                  </span>
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-sm py-1 px-2 md:px-3 rounded-full">
                    Bootstrap
                  </span>
                  <span className="bg-[#FFC150]/25 text-[#1E3A8A] text-sm py-1 px-2 md:px-3 rounded-full">
                    PHP
                  </span>
                </div>
                <p className="text-sm md:text-md">{detailPath.description}</p>
                <div className="flex flex-col gap-2">
                  <p className="font-semibold text-sm md:text-md">
                    Kursus ini memiliki 4 Tahapan
                  </p>
                  <ul className="flex flex-col  space-y-2 md:space-y-3">
                    {pivotCourses.map((pivot, index) => (
                      <li
                        key={index}
                        className="flex flex-row gap-2 items-center"
                      >
                        <span className="border-2 border-[#1E3A8A] text-[#1E3A8A] font-bold w-4 h-4 md:w-5 md:h-5 flex justify-center items-center text-[10px] md:text-[11px] rounded-full">
                          {index + 1}
                        </span>
                        <span className="text-md">{pivot.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            {/* Forum Diskusi */}
            <div>
              <button className="text-sm md:text-md bg-[#1E3A8A] text-white px-3 md:px-4 py-1.5 md:py-2 rounded-[6px]">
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
