"use client";
import { useRouter } from "next/navigation";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import React, { use, useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import { getPathByCategories } from "@/app/api/student/path";
import Link from "next/link";
import { getDecryptedToken } from "@/app/api/student/dashboard";

const StudentClassroomPage = () => {
  const router = useRouter();

  const encryptedTokenEnroll = Cookies.get("enrypted_enroll_token");

  const [classCategoryId, setClassCategoryId] = useState(
    Number(Cookies.get("class_category_id")) || null
  );
  const [tokenEnroll, setTokenEnroll] = useState(
    Cookies.get("token_enroll") || null
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingPath, setIsLoadingPath] = useState(true);
  const [error, setError] = useState(null);

  const [pathData, setPathData] = useState([
    {
      id: 0,
      path_name: "",
      description_path: "",
      total_classrooms: 0,
      created_at: "",
      updated_at: "",
    },
  ]);

  const decryptToken = async (token) => {
    try {
      const response = await getDecryptedToken(token);
      const data = response.data;
      if (data.category_class_id && data.token) {
        Cookies.set("class_category_id", data.category_class_id, {
          expires: 1,
        });
        Cookies.set("token_enroll", data.token, { expires: 1 });

        setClassCategoryId(data.category_class_id);
        setTokenEnroll(data.token);
      }
    } catch (error) {
      console.error("Error fetching decrypted token:", error);
    }
  };

  const fetchLearningPathDataEnroll = useCallback(async () => {
    try {
      const responseCategory = await getPathByCategories(classCategoryId);
      setPathData(responseCategory.data);
    } catch (error) {
      if (error.status == 404) {
        setError(error.data.error);
      } else {
        setError("Terjadi kesalahan saat mengambil data");
      }
    }
  }, [classCategoryId]);

  useEffect(() => {
    if (!(encryptedTokenEnroll || (tokenEnroll && classCategoryId))) {
      router.push("/dashboard/student");
      return;
    }

    const initializeData = async () => {
      if (!(tokenEnroll && classCategoryId)) {
        await decryptToken(encryptedTokenEnroll);
        return; // Exit early as decryptToken redirects to the same page with updated cookies
      }
      await fetchLearningPathDataEnroll();
      setIsLoadingPath(false);
      Cookies.remove("enrypted_enroll_token");
      console.log("removed encrypted token");
    };

    initializeData();
    setIsLoading(false);
  }, [tokenEnroll, classCategoryId, encryptedTokenEnroll, router, fetchLearningPathDataEnroll]);

  const dataBreadcrumb = [{ text: "Enroll" }, { text: `Select Learning Path` }];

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
          {isLoadingPath ? (
            // Skeleton loading for learning paths
            <>
              {[1, 2, 3].map((index) => (
                <div
                  key={index}
                  className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-neutral-200 to-neutral-100 animate-pulse h-36"
                >
                  <div className="absolute top-0 right-0 p-3 bg-neutral-300 rounded-bl-[13px] h-8 w-8"></div>
                  <div className="h-6 bg-neutral-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-neutral-300 rounded w-1/4"></div>
                  <div className="ml-auto mt-auto">
                    <div className="h-12 w-12 bg-neutral-300 rounded-full"></div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            // Actual learning path data
            pathData?.map((lp, index) => (
              <Link
                key={index}
                href={`enroll/${lp.id}`}
                className="p-5 flex flex-col relative rounded-[16px] overflow-hidden bg-gradient-to-br from-[#3554FE] to-[#69B8FC] text-white"
              >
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
                <h3 className="w-[200px] text-xl">{lp.path_name}</h3>
                <span className="text-sm font-light">
                  {lp.total_classrooms} Kelas
                </span>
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
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;
