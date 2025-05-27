"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import Link from "next/link";
import { useEffect, useState } from "react";
import AttendanceChart from "@/app/component/general/AttendanceChart";
import { getAllPath, getAllPathTaken } from "@/app/api/student/path";

const StudentClassroomPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const sections = [
    { id: "dipelajari", label: "Dipelajari" },
    { id: "belum dipelajari", label: "Belum Dipelajari" },
    { id: "selesai", label: "Selesai" },
  ];
  const [activeSection, setActiveSection] = useState(sections[0].id);

  const topicData = {
    data: [50, 30, 10, 10],
    labels: ["Code", "Data", "Jaringan", "Desain"],
    colors: ["#1E3A8A", "#566BA7", "#8F9CC4", "#C7CEE2"],
  };

  const [allPathData, setAllPathData] = useState([
    {
      id: 0,
      name: "",
      description: "",
      type_path: "",
      image: "",
    },
  ]);

  const fetchData = async (status?: string) => {
    try {
      const responsePathData = await getAllPathTaken(status);
      setAllPathData(responsePathData.data);
      console.log("responsePathData", responsePathData.data);
    } catch (error) {
      setError(error.message);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData(activeSection);
    console.log("activeSection", activeSection);
  }, [activeSection]);

  const dataBreadcrumb = [{ text: "Learning Path", href: "" }];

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
      <Breadcrumb items={dataBreadcrumb} className="mb-4" />

      <div className="p-3 md:p-4 lg:p-6 gap-x-4 gap-y-4 md:gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-6">
          {/* Pilihan Learning Path */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              {/* Filter */}
              <div className="flex flex-wrap justify-between lg:justify-normal gap-2 bg-[#DEDFE1]/40 rounded-[8px] w-full overflow-x-auto">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    className={`py-2 px-3 md:px-4 rounded-[8px] text-sm whitespace-nowrap
          ${activeSection === section.id && "text-white font-semibold bg-blue1"}
        `}
                    onClick={() => setActiveSection(section.id)}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {/* card */}
              {allPathData.length > 0 ? (
                allPathData.map((pathData) => (
                  <Link
                    key={pathData.id}
                    href={`/dashboard/student/learning-path/${pathData.id}`}
                  >
                    <div
                      key={pathData.id}
                      className={`p-3 md:p-5 flex flex-col relative rounded-[16px] overflow-hidden text-white h-[160px] md:h-[200px] transform transition-transform duration-300 hover:scale-105 ${
                        pathData.image
                          ? "bg-cover bg-center"
                          : "bg-gradient-to-br from-[#3554FE] to-[#69B8FC]"
                      }`}
                      style={
                        pathData.image
                          ? { backgroundImage: `url(${pathData.image})` }
                          : {}
                      }
                    >
                      {/* Icon Premium */}
                      {pathData.type_path !== "free" && (
                        <div className="absolute top-0 right-0 p-2 md:p-3 bg-[#FFCC00] rounded-bl-[13px]">
                          <svg
                            className="w-3.5 h-3 md:w-[18px] md:h-4"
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
                      )}
                      <h3 className="w-full text-lg md:text-xl">
                        {pathData.name}
                      </h3>
                      <span className="text-sm md:text-md font-light">
                        5 Kursus
                      </span>
                      <div className="absolute bottom-2 md:bottom-3 right-2 md:right-3">
                        <svg
                          className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12"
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
                  </Link>
                ))
              ) : (
                <div className="col-span-4 text-center text-gray-500">
                  Tidak ada learning path yang tersedia.
                </div>
              )}
            </div>
          </div>
          {/* Persentase Learning Path */}
          <div className="lg:col-span-2 lg:order-2 mb-4 lg:mb-0">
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
                Topik
              </h3>
              <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
                <AttendanceChart
                  data={topicData.data}
                  labels={topicData.labels}
                  colors={topicData.colors}
                  place="right"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;
