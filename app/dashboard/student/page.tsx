"use client";
import { getProfile } from "@/app/api/general";
import {
  getLastStudys,
  getStudentAssignments,
  getStudentInformations,
  getStudentStatistics2,
} from "@/app/api/student/dashboard";
import StudentDashboardEventSlider from "@/app/dashboard/student/_components/StudentDashboardEventSlider";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const StudentPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statistik, setStatistik] = useState({
    name: "",
    nim: "",
    image: "",
    classroom_count: 0,
    learning_path_count: 0,
    assignment_count: 0,
    certificate_count: 0,
  });

  const [lastStudys, setLastStudys] = useState([
    {
      id: 0,
      title: "",
      image: "",
      progress: "",
      last_article: {
        id: 0,
        title: "",
      },
    },
  ]);

  const [assignments, setAssignments] = useState([
    {
      id: 0,
      title: "",
      description: "",
      start_time: "",
      deadline: "",
      is_uploaded: false,
      classroom: {
        id: 0,
        name: "",
      },
      tasks: {
        id: 0,
        score: 0,
        is_submitted: true,
        submitted_at: "",
      },
    },
  ]);

  const [informations, setInformations] = useState([
    {
      id: 158,
      title: "Pergantian jadwal pertemuan selanjutnya senin 14.00 3",
      description: "Hari senin 14.00 WIB",
      name_classroom: "Wafiq EXPERT 1",
      created_at: "2025-05-12 16:51:14",
    },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseStatistics = await getStudentStatistics2();
        setStatistik(responseStatistics.data);

        const responseLastStudys = await getLastStudys();
        setLastStudys(responseLastStudys.data);

        const responseAssignments = await getStudentAssignments();
        setAssignments(responseAssignments.data);

        const responseInformations = await getStudentInformations();
        setInformations(responseInformations.data);

        setIsLoading(false);
      } catch (err) {
        setError("Failed to load data. Please try again.");
        setIsLoading(false);
        window.location.reload();
      }
    };

    fetchData();
  }, []);

  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      const responseProfile = await getProfile();
      setProfile(responseProfile.data);
    };
    fetchData();
  }, []);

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

  const today = new Date();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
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
    <div className="flex flex-col gap-4">
      {/* Profile */}
      <div className="bg-blue1 w-full rounded-[16px] text-white py-4 px-4 lg:px-8 lg:py-8">
        <h2 className="text-2xl">HALO, {profile.name}</h2>
        <p className="text-white text-md lg:text-base font-medium mt-4">
          Ayooo, mulai belajar lagi mengubah idemu menjadi kode.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="w-full flex flex-col gap-2">
          {/* Info Card */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {/* Card Kelas */}
            <div className="bg-gradient-to-br from-[#EF5488] to-[#EF5454] text-white rounded-[12px] overflow-hidden flex flex-col justify-between">
              <div className="px-4 pt-2">
                <div className="flex flex-row justify-between">
                  <div>
                    <h3 className="text-2xl">{statistik.classroom_count}</h3>
                    <p className="text-md absolute">Kelas</p>
                  </div>
                  <svg
                    width="54"
                    height="60"
                    viewBox="0 0 54 60"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M50.858 24.7208C48.7601 24.3412 46.6316 24.1557 44.4997 24.1667C43.2747 24.1667 42.0788 24.1667 40.883 24.4C39.3943 22.4134 37.494 20.7718 35.3122 19.5875C37.1863 17.5407 38.2267 14.8668 38.2288 12.0917C38.2288 9.10577 37.0427 6.24217 34.9313 4.13082C32.82 2.01947 29.9564 0.833328 26.9705 0.833328C23.9846 0.833328 21.121 2.01947 19.0096 4.13082C16.8983 6.24217 15.7122 9.10577 15.7122 12.0917C15.7143 14.8668 16.7547 17.5407 18.6288 19.5875C16.46 20.778 14.5628 22.407 13.058 24.3708C11.9205 24.1667 10.7247 24.1667 9.49966 24.1667C7.36589 24.1749 5.23743 24.38 3.14132 24.7792C2.46186 24.9034 1.84854 25.2647 1.41057 25.7989C0.972595 26.333 0.738391 27.0052 0.749656 27.6958V51.7583C0.74896 52.1868 0.842683 52.6102 1.02416 52.9984C1.20564 53.3865 1.47041 53.7299 1.79966 54.0042C2.12682 54.28 2.51068 54.4805 2.92401 54.5914C3.33734 54.7023 3.77001 54.7209 4.19132 54.6458C5.93669 54.2657 7.71399 54.0509 9.49966 54.0042C15.1495 53.998 20.6768 55.6511 25.3955 58.7583L25.7747 58.9042C26.1615 59.0721 26.578 59.1613 26.9997 59.1667C27.278 59.1632 27.5539 59.1139 27.8163 59.0208H28.0205L28.3997 58.875C33.1633 55.688 38.7683 53.9923 44.4997 54.0042C46.2816 54.0125 48.0589 54.1882 49.808 54.5292C50.2293 54.6042 50.662 54.5856 51.0753 54.4747C51.4886 54.3639 51.8725 54.1634 52.1997 53.8875C52.5289 53.6133 52.7937 53.2699 52.9751 52.8817C53.1566 52.4935 53.2503 52.0702 53.2497 51.6417V27.5792C53.2472 26.8985 53.0067 26.2402 52.5699 25.7182C52.1331 25.1962 51.5275 24.8433 50.858 24.7208ZM26.9997 6.66666C28.366 6.76705 29.6437 7.38065 30.5763 8.38424C31.5088 9.38783 32.0271 10.7071 32.0271 12.0771C32.0271 13.4471 31.5088 14.7663 30.5763 15.7699C29.6437 16.7735 28.366 17.3871 26.9997 17.4875C25.6334 17.3871 24.3556 16.7735 23.4231 15.7699C22.4905 14.7663 21.9722 13.4471 21.9722 12.0771C21.9722 10.7071 22.4905 9.38783 23.4231 8.38424C24.3556 7.38065 25.6334 6.76705 26.9997 6.66666ZM24.083 51.3792C19.5116 49.2661 14.5358 48.1714 9.49966 48.1708C8.53716 48.1708 7.57466 48.1708 6.58299 48.3167V30C9.0288 29.7264 11.5 29.7754 13.933 30.1458H14.2538C17.7293 30.7846 21.0598 32.0496 24.083 33.8792V51.3792ZM26.9997 28.8333C25.7027 28.0852 24.3581 27.4226 22.9747 26.85H22.7997C21.8372 26.4708 20.8747 26.0917 19.883 25.8C21.9081 24.1882 24.4116 23.2955 26.9997 23.2625C29.5808 23.2789 32.0837 24.1508 34.1163 25.7417C31.6403 26.5147 29.2545 27.5512 26.9997 28.8333ZM47.4163 48.3167C41.4274 47.7149 35.3864 48.7218 29.9163 51.2333V33.7333C32.945 31.9507 36.2775 30.7442 39.7455 30.175H40.3288C42.6738 29.8098 45.0562 29.751 47.4163 30V48.3167Z"
                      fill="#AD283A"
                      fill-opacity="0.6"
                    />
                  </svg>
                </div>
              </div>
            </div>
            {/* Card Learning Path */}
            <div className="bg-gradient-to-br from-[#69D4FF] to-[#2E63EA] text-white rounded-[12px] overflow-hidden flex flex-col justify-between">
              <div className="px-4 pt-2">
                <div className="flex flex-row justify-between">
                  <div>
                    <h3 className="text-2xl">
                      {statistik.learning_path_count}
                    </h3>
                    <p className="text-md absolute">Learning Path</p>
                  </div>
                  <svg
                    width="55"
                    height="55"
                    viewBox="0 0 55 55"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M13.9582 38.3333C13.4225 38.3333 12.8989 38.4921 12.4535 38.7897C12.0081 39.0873 11.661 39.5103 11.456 40.0052C11.251 40.5001 11.1974 41.0446 11.3019 41.57C11.4064 42.0954 11.6643 42.578 12.0431 42.9567C12.4219 43.3355 12.9044 43.5934 13.4298 43.6979C13.9552 43.8024 14.4997 43.7488 14.9946 43.5438C15.4895 43.3388 15.9125 42.9917 16.2101 42.5463C16.5077 42.1009 16.6665 41.5773 16.6665 41.0416C16.6665 40.3233 16.3812 39.6345 15.8733 39.1266C15.3653 38.6186 14.6765 38.3333 13.9582 38.3333ZM46.6207 27.5L49.9519 24.1687C51.4735 22.6453 52.3281 20.5802 52.3281 18.4271C52.3281 16.2739 51.4735 14.2088 49.9519 12.6854L42.2873 5.04789C40.7639 3.52635 38.6988 2.67171 36.5457 2.67171C34.3925 2.67171 32.3274 3.52635 30.804 5.04789L27.4998 8.37914C27.4573 6.25254 26.5825 4.22743 25.0634 2.73866C23.5442 1.2499 21.5019 0.416216 19.3748 0.416641H8.5415C6.38662 0.416641 4.31999 1.27267 2.79626 2.7964C1.27253 4.32013 0.416504 6.38676 0.416504 8.54164V46.4583C0.416504 48.6132 1.27253 50.6798 2.79626 52.2035C4.31999 53.7273 6.38662 54.5833 8.5415 54.5833H46.4582C48.6131 54.5833 50.6797 53.7273 52.2034 52.2035C53.7271 50.6798 54.5832 48.6132 54.5832 46.4583V35.625C54.5836 33.498 53.7499 31.4556 52.2612 29.9364C50.7724 28.4173 48.7473 27.5425 46.6207 27.5ZM22.0832 46.4583C22.0832 47.1766 21.7978 47.8655 21.2899 48.3734C20.782 48.8813 20.0931 49.1666 19.3748 49.1666H8.5415C7.82321 49.1666 7.13433 48.8813 6.62642 48.3734C6.11851 47.8655 5.83317 47.1766 5.83317 46.4583V8.54164C5.83317 7.82335 6.11851 7.13447 6.62642 6.62656C7.13433 6.11865 7.82321 5.83331 8.5415 5.83331H19.3748C20.0931 5.83331 20.782 6.11865 21.2899 6.62656C21.7978 7.13447 22.0832 7.82335 22.0832 8.54164V46.4583ZM27.4998 16.0166L34.6498 8.86664C35.1573 8.36221 35.8437 8.07908 36.5592 8.07908C37.2747 8.07908 37.9611 8.36221 38.4686 8.86664L46.1332 16.6666C46.6376 17.1741 46.9207 17.8605 46.9207 18.576C46.9207 19.2915 46.6376 19.9779 46.1332 20.4854L38.3332 28.2854L27.4998 38.9833V16.0166ZM49.1665 46.4583C49.1665 47.1766 48.8812 47.8655 48.3733 48.3734C47.8653 48.8813 47.1765 49.1666 46.4582 49.1666H27.0123C27.2902 48.3639 27.4454 47.5239 27.4728 46.675L41.2311 32.9166H46.4582C47.1765 32.9166 47.8653 33.202 48.3733 33.7099C48.8812 34.2178 49.1665 34.9067 49.1665 35.625V46.4583Z"
                      fill="#1B5DBB"
                      fill-opacity="0.6"
                    />
                  </svg>
                </div>
              </div>
            </div>
            {/* Card Tugas */}
            <div className="bg-gradient-to-br from-[#FF7C50] to-[#FF5050] text-white rounded-[12px] overflow-hidden flex flex-col justify-between">
              <div className="px-4 pt-2">
                <div className="flex flex-row justify-between">
                  <div>
                    <h3 className="text-2xl">{statistik.assignment_count}</h3>
                    <p className="text-md absolute">Tugas</p>
                  </div>
                  <svg
                    width="45"
                    height="55"
                    viewBox="0 0 45 55"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fill-rule="evenodd"
                      clip-rule="evenodd"
                      d="M17.3337 1.34019e-06H27.6668C31.1053 -4.98226e-05 33.8768 -0.000100861 36.0564 0.298076C38.3195 0.607662 40.225 1.26994 41.7383 2.80973C43.2519 4.34953 43.9026 6.28827 44.2071 8.59087C44.5 10.8087 44.5 13.6286 44.5 17.1271V37.873C44.5 41.3715 44.5 44.1913 44.2071 46.4093C43.9026 48.7118 43.2519 50.6504 41.7383 52.1904C40.225 53.7301 38.3195 54.3924 36.0564 54.702C33.8768 55 31.105 55 27.6668 55H17.3338C13.8953 55 11.1237 55 8.94398 54.702C6.68087 54.3924 4.77537 53.7301 3.26201 52.1904C1.74863 50.6504 1.09771 48.7118 0.793436 46.4093C0.696134 45.6728 0.63114 44.8703 0.587744 43.9985C0.489487 43.6828 0.470354 43.338 0.547642 42.9941C0.500399 41.48 0.500424 39.7768 0.500475 37.873V17.1271C0.500424 13.6286 0.500374 10.8087 0.793436 8.59087C1.09771 6.28827 1.74863 4.34953 3.26201 2.80973C4.77537 1.26994 6.68087 0.607662 8.94395 0.298076C11.1237 -0.000100861 13.8953 -4.98226e-05 17.3337 1.34019e-06ZM4.33912 43.4861C4.37733 44.3911 4.43725 45.187 4.53118 45.8979C4.77924 47.775 5.23291 48.7689 5.92878 49.477C6.62463 50.1851 7.60159 50.6466 9.4465 50.899C11.3456 51.1587 13.8627 51.1628 17.4717 51.1628H27.5288C31.1377 51.1628 33.6548 51.1587 35.554 50.899C37.3987 50.6466 38.3758 50.1851 39.0717 49.477C39.7674 48.7689 40.2212 47.775 40.4691 45.8979C40.6776 44.3213 40.7186 42.3265 40.7266 39.6512H26.9002V46.7651C26.9002 46.7873 26.9002 46.8101 26.9002 46.8339C26.9007 47.1186 26.9012 47.5241 26.8477 47.8725C26.7823 48.2982 26.5671 49.1199 25.7308 49.6197C24.9253 50.1009 24.1373 49.9221 23.7629 49.8037C23.4366 49.7003 23.0785 49.5269 22.8115 49.3977C22.7904 49.3874 22.7698 49.3775 22.7499 49.3677L19.986 48.0319L17.222 49.3677C17.2021 49.3775 17.1815 49.3872 17.1604 49.3977C16.8935 49.5269 16.5355 49.7003 16.209 49.8037C15.8345 49.9221 15.0467 50.1009 14.2412 49.6197C13.4047 49.1199 13.1896 48.2982 13.1242 47.8725C13.0707 47.5241 13.0713 47.1186 13.0717 46.8339C13.0717 46.8101 13.0718 46.7873 13.0718 46.7651V39.6512H12.1862C9.72659 39.6512 8.86669 39.6675 8.20775 39.8474C6.3992 40.3403 4.95742 41.7082 4.33912 43.4861ZM16.8431 39.6512V45.3026L18.7271 44.3922C18.7316 44.3899 18.7392 44.386 18.7492 44.3809C18.8724 44.3167 19.3916 44.0466 19.986 44.0466C20.5801 44.0466 21.0993 44.3167 21.2228 44.3809C21.2328 44.386 21.2401 44.3899 21.2449 44.3922L23.1288 45.3026V39.6512H16.8431ZM12.1862 35.814C12.0877 35.814 11.9907 35.814 11.895 35.814C9.83845 35.8132 8.43512 35.8127 7.23164 36.1409C6.15559 36.4343 5.15746 36.9134 4.27186 37.543V17.2674C4.27186 13.5954 4.27586 11.0345 4.53118 9.10217C4.77924 7.22508 5.23291 6.23104 5.92878 5.52305C6.62463 4.81506 7.60159 4.35344 9.4465 4.10108C11.3456 3.84128 13.8627 3.83721 17.4717 3.83721H27.5288C31.1377 3.83721 33.6548 3.84128 35.554 4.10108C37.3987 4.35344 38.3758 4.81506 39.0717 5.52305C39.7674 6.23104 40.2212 7.22508 40.4691 9.10217C40.7246 11.0345 40.7286 13.5954 40.7286 17.2674V35.814H12.1862ZM10.5575 14.7093C10.5575 13.6497 11.4017 12.7907 12.4432 12.7907H32.5573C33.5987 12.7907 34.443 13.6497 34.443 14.7093C34.443 15.7689 33.5987 16.6279 32.5573 16.6279H12.4432C11.4017 16.6279 10.5575 15.7689 10.5575 14.7093ZM10.5575 23.6628C10.5575 22.6032 11.4017 21.7442 12.4432 21.7442H25.0145C26.0559 21.7442 26.9002 22.6032 26.9002 23.6628C26.9002 24.7224 26.0559 25.5814 25.0145 25.5814H12.4432C11.4017 25.5814 10.5575 24.7224 10.5575 23.6628Z"
                      fill="#CB2A20"
                      fill-opacity="0.6"
                    />
                  </svg>
                </div>
              </div>
              <div className="py-1 bg-[#CB2A20]/40">
                <Link
                  className="text-sm flex flex-row items-center gap-2 justify-center"
                  href={"#"}
                >
                  Lihat Tugas
                  <svg
                    width="4"
                    height="6"
                    viewBox="0 0 4 6"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M0.515405 0.59494L2.69336 2.77289L0.515405 4.95085"
                      stroke="white"
                      stroke-width="0.871182"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
            {/* Card Sertifikat */}
            <div className="bg-gradient-to-br from-[#AF6AA8] to-[#6B6AAF] text-white rounded-[12px] overflow-hidden flex flex-col justify-between">
              <div className="px-4 pt-2">
                <div className="flex flex-row justify-between">
                  <div>
                    <h3 className="text-2xl">{statistik.certificate_count}</h3>
                    <p className="text-md ">Sertifikat</p>
                  </div>
                  <svg
                    width="59"
                    height="63"
                    viewBox="0 0 59 63"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M57.5885 48.125L49.0068 33.305C50.7629 30.0798 51.6777 26.464 51.6668 22.7917C51.6668 16.9127 49.3314 11.2745 45.1743 7.11747C41.0173 2.96041 35.3791 0.625 29.5001 0.625C23.6212 0.625 17.983 2.96041 13.8259 7.11747C9.66889 11.2745 7.33348 16.9127 7.33348 22.7917C7.32258 26.464 8.23742 30.0798 9.99348 33.305L1.41182 48.125C1.13334 48.6073 0.987 49.1546 0.98755 49.7115C0.988101 50.2684 1.13552 50.8154 1.41495 51.2971C1.69438 51.7789 2.09592 52.1785 2.57907 52.4555C3.06222 52.7325 3.60988 52.8772 4.16682 52.875H13.2551L17.8785 60.665C18.0343 60.9232 18.2263 61.1578 18.4485 61.3617C19.0355 61.9275 19.8182 62.2451 20.6335 62.2483H21.0768C21.5549 62.1829 22.0117 62.0091 22.4123 61.7402C22.813 61.4713 23.1468 61.1143 23.3885 60.6967L29.5001 50.1833L35.6118 60.7917C35.857 61.2034 36.1924 61.5542 36.5929 61.8175C36.9933 62.0808 37.4483 62.2497 37.9235 62.3117H38.3668C39.1931 62.3166 39.9886 61.9984 40.5835 61.425C40.7965 61.2327 40.9781 61.0084 41.1218 60.76L45.7451 52.97H54.8335C55.3915 52.9722 55.9402 52.827 56.424 52.5489C56.9077 52.2709 57.3095 51.8699 57.5885 51.3867C57.8844 50.8942 58.0407 50.3304 58.0407 49.7558C58.0407 49.1813 57.8844 48.6175 57.5885 48.125ZM20.6018 52.97L17.7835 48.2517C17.506 47.7835 17.1125 47.3948 16.641 47.123C16.1695 46.8513 15.636 46.7056 15.0918 46.7H9.61348L14.1418 38.8467C17.2601 41.8515 21.1902 43.8771 25.4468 44.6733L20.6018 52.97ZM29.5001 38.625C26.3686 38.625 23.3074 37.6964 20.7036 35.9566C18.0998 34.2168 16.0704 31.744 14.8721 28.8508C13.6737 25.9577 13.3601 22.7741 13.971 19.7027C14.582 16.6314 16.09 13.8101 18.3043 11.5958C20.5186 9.38148 23.3399 7.8735 26.4112 7.26257C29.4826 6.65163 32.6661 6.96519 35.5593 8.16357C38.4525 9.36196 40.9253 11.3914 42.6651 13.9951C44.4049 16.5989 45.3335 19.6601 45.3335 22.7917C45.3335 26.9909 43.6653 31.0182 40.696 33.9875C37.7267 36.9569 33.6994 38.625 29.5001 38.625ZM43.9085 46.7C43.3643 46.7056 42.8307 46.8513 42.3593 47.123C41.8878 47.3948 41.4943 47.7835 41.2168 48.2517L38.3985 52.97L33.5851 44.5783C37.8268 43.7658 41.7424 41.742 44.8585 38.7517L49.3868 46.605L43.9085 46.7Z"
                      fill="#5A4F8A"
                      fill-opacity="0.6"
                    />
                  </svg>
                </div>
              </div>
              <div className="py-1 bg-[#5A4F8A]/40">
                <Link
                  className="text-sm flex flex-row items-center gap-2 justify-center"
                  href={"/dashboard/student/sertifikat"}
                >
                  Lihat Sertifikat
                  <svg
                    width="4"
                    height="6"
                    viewBox="0 0 4 6"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M0.515405 0.59494L2.69336 2.77289L0.515405 4.95085"
                      stroke="white"
                      stroke-width="0.871182"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
          {/* Kegiatan */}
          <div className="mt-4">
            <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 0.9C4.5 0.9 0.9 4.5 0.9 9C0.9 13.5 4.5 17.1 9 17.1C13.5 17.1 17.1 13.5 17.1 9C17.1 4.5 13.5 0.9 9 0.9ZM9 15.3C5.5 15.3 2.7 12.5 2.7 9C2.7 5.5 5.5 2.7 9 2.7C12.5 2.7 15.3 5.5 15.3 9C15.3 12.5 12.5 15.3 9 15.3ZM9.9 5.4H8.1V9.9H12.6V8.1H9.9V5.4Z"
                  fill="white"
                />
              </svg>
              Kegiatan
            </h3>
            <StudentDashboardEventSlider />
          </div>
        </div>

        {/* Lanjut Belajar */}
        <div className="lg:w-2/5">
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
            Lanjutkan Belajar
          </h3>
          <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
            {/* Lanjut Belajar Item */}
            {lastStudys.slice(0, 4).map((lastStudy, index) => (
              <Link
                key={index}
                className="flex flex-row gap-2 m-2 p-1 border-b"
                href={
                  "/kursus/" +
                  lastStudy.id +
                  "/artikel/" +
                  lastStudy.last_article?.id
                }
              >
                <Image
                  width={400}
                  height={400}
                  src={lastStudy.image}
                  className="bg-cover w-16 h-16 aspect-square object-cover rounded"
                  alt=""
                />
                <div className="flex flex-col">
                  <span className="text-md font-semibold">
                    {lastStudy.title}
                  </span>
                  <p className="text-sm font-semibold text-blue1">
                    {lastStudy.last_article?.title}
                  </p>
                  <div className="flex flex-row gap-1 items-center">
                    <svg
                      width="13"
                      height="10"
                      viewBox="0 0 10 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7.44581 2.33991L4.48754 5.29819C4.13576 5.64996 3.56543 5.64996 3.21366 5.29819C2.86115 4.94568 2.862 4.37389 3.21555 4.02243L5.5096 1.74192L6.08572 1.1658C6.78669 0.464829 7.9232 0.464829 8.62417 1.1658C9.32514 1.86678 9.32514 3.00328 8.62417 3.70425L8.05672 4.27171L5.90609 6.42233C4.79362 7.58116 3.10795 7.75748 1.92936 6.62604C0.765209 5.50845 0.962529 3.83293 2.13961 2.65585L4.28176 0.513367"
                        stroke="black"
                        stroke-width="0.833333"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                    <span className="text-sm">{lastStudy.progress}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Tugas */}
        <div className="lg:w-[900px]">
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
            Tugas
          </h3>
          <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
            {/* Tugas Item */}
            {assignments?.length ? (
              assignments?.map((assignment, index) => (
                <div
                  key={index}
                  className="w-full flex flex-col gap-2 justify-between border p-4 rounded-[12px] transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="flex flex-row gap-2 w-full">
                    <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center transition-transform duration-300 hover:rotate-3 hover:scale-105 min-w-[60px]">
                      <svg
                        width="36"
                        height="46"
                        viewBox="0 0 36 46"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="transition-transform duration-300 hover:scale-110"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546ZM3.1411 36.2131C3.17236 36.9536 3.22139 37.6047 3.29824 38.1864C3.50119 39.7222 3.87238 40.5354 4.44173 41.1147C5.01106 41.6941 5.81039 42.0716 7.31987 42.2782C8.87371 42.4907 10.9331 42.494 13.886 42.494H22.1144C25.0672 42.494 27.1266 42.4907 28.6806 42.2782C30.1899 42.0716 30.9893 41.6941 31.5587 41.1147C32.1279 40.5354 32.4992 39.7222 32.702 38.1864C32.8726 36.8964 32.9061 35.2643 32.9127 33.0754H21.6002V38.8959C21.6002 38.9141 21.6002 38.9327 21.6002 38.9522C21.6006 39.1852 21.601 39.5169 21.5572 39.802C21.5037 40.1502 21.3276 40.8225 20.6434 41.2315C19.9843 41.6252 19.3396 41.4789 19.0333 41.382C18.7663 41.2974 18.4733 41.1555 18.2549 41.0498C18.2376 41.0415 18.2207 41.0333 18.2045 41.0253L15.9431 39.9324L13.6816 41.0253C13.6653 41.0333 13.6485 41.0412 13.6312 41.0498C13.4128 41.1555 13.1199 41.2974 12.8528 41.382C12.5464 41.4789 11.9018 41.6252 11.2428 41.2315C10.5584 40.8225 10.3824 40.1502 10.3289 39.802C10.2851 39.5169 10.2856 39.1852 10.2859 38.9522C10.2859 38.9327 10.286 38.9141 10.286 38.8959V33.0754H9.56141C7.54903 33.0754 6.84547 33.0888 6.30634 33.2359C4.82662 33.6393 3.64698 34.7584 3.1411 36.2131ZM13.3717 33.0754V37.6993L14.9131 36.9544C14.9168 36.9525 14.923 36.9494 14.9312 36.9452C15.032 36.8927 15.4568 36.6716 15.9431 36.6716C16.4292 36.6716 16.854 36.8927 16.955 36.9452C16.9632 36.9494 16.9692 36.9525 16.9731 36.9544L18.5145 37.6993V33.0754H13.3717ZM9.56141 29.9359C9.48083 29.9359 9.40144 29.9359 9.32321 29.9359C7.64055 29.9352 6.49237 29.9348 5.50771 30.2034C4.6273 30.4434 3.81065 30.8355 3.08607 31.3505V14.7615C3.08607 11.7571 3.08934 9.66174 3.29824 8.08077C3.50119 6.54498 3.87238 5.73167 4.44173 5.1524C5.01106 4.57314 5.81039 4.19545 7.31987 3.98898C8.87371 3.77641 10.9331 3.77308 13.886 3.77308H22.1144C25.0672 3.77308 27.1266 3.77641 28.6806 3.98898C30.1899 4.19545 30.9893 4.57314 31.5587 5.1524C32.1279 5.73167 32.4992 6.54498 32.702 8.08077C32.911 9.66174 32.9143 11.7571 32.9143 14.7615V29.9359H9.56141ZM8.22887 12.6684C8.22887 11.8015 8.91961 11.0987 9.77171 11.0987H26.2287C27.0807 11.0987 27.7715 11.8015 27.7715 12.6684C27.7715 13.5354 27.0807 14.2382 26.2287 14.2382H9.77171C8.91961 14.2382 8.22887 13.5354 8.22887 12.6684ZM8.22887 19.994C8.22887 19.1271 8.91961 18.4242 9.77171 18.4242H20.0573C20.9094 18.4242 21.6002 19.1271 21.6002 19.994C21.6002 20.8609 20.9094 21.5638 20.0573 21.5638H9.77171C8.91961 21.5638 8.22887 20.8609 8.22887 19.994Z"
                          fill="#1E3A8A"
                        />
                      </svg>
                    </div>
                    <div className="flex flex-col gap-2 flex-1">
                      <div className="flex flex-row justify-between gap-1 items-start sm:items-center">
                        <p className="transition-colors duration-300 hover:text-[#1E3A8A] font-medium">
                          {assignment.title}
                        </p>
                        <span className="text-sm sm:text-md text-[#888888] animate-pulse">
                          {new Date(assignment.start_time).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>
                      <p className="text-sm transition-opacity duration-300 hover:opacity-80">
                        {assignment.description
                          .split(" ")
                          .slice(0, 20)
                          .join(" ")}
                        {assignment.description.split(" ").length > 20 &&
                          " ..."}
                      </p>
                      <div className="flex flex-col lg:flex-row gap-1 items-start bg-[#FFC150]/25 py-1 px-4 rounded-[6px] text-sm text-[#1E3A8A] max-w-full group transition duration-300 hover:bg-[#FFC150]/40">
                        <div className="flex flex-row">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 10 10"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="transition-transform duration-300 group-hover:rotate-12"
                          >
                            <path
                              d="M8.66343 5.29584C8.66343 5.06573 8.47688 4.87918 8.24676 4.87918C8.01664 4.87918 7.8301 5.06573 7.8301 5.29584H8.66343ZM4.68393 2.1831C4.91405 2.1831 5.1006 1.99655 5.1006 1.76643C5.1006 1.53631 4.91405 1.34977 4.68393 1.34977V2.1831ZM6.88201 5.29584C6.88201 5.06573 6.69546 4.87918 6.46535 4.87918C6.23523 4.87918 6.04868 5.06573 6.04868 5.29584H6.88201ZM4.68393 3.94781C4.91405 3.94781 5.1006 3.76126 5.1006 3.53114C5.1006 3.30102 4.91405 3.11447 4.68393 3.11447V3.94781ZM6.55173 3.96093C6.71521 3.79898 6.71646 3.53516 6.55451 3.37168C6.39256 3.20819 6.12874 3.20695 5.96526 3.3689L6.55173 3.96093ZM4.39069 4.92869C4.22721 5.09064 4.22597 5.35446 4.38792 5.51794C4.54987 5.68143 4.81368 5.68267 4.97716 5.52072L4.39069 4.92869ZM8.62109 2.57309L8.91433 2.8691C9.02677 2.75772 9.0664 2.59224 9.0166 2.442C8.96681 2.29177 8.83619 2.18271 8.67948 2.16054L8.62109 2.57309ZM7.20399 3.97691L7.07334 4.37256C7.22213 4.42169 7.3859 4.38319 7.49722 4.27292L7.20399 3.97691ZM5.94433 2.72907L5.6511 2.43306C5.53817 2.54493 5.49873 2.7113 5.54942 2.86195L5.94433 2.72907ZM7.36144 1.32526L7.77384 1.26578C7.75138 1.11003 7.64308 0.980212 7.49387 0.930195C7.34466 0.880178 7.18001 0.918493 7.06821 1.02924L7.36144 1.32526ZM6.25925 3.66495L5.86434 3.79783C5.90616 3.92213 6.00407 4.01948 6.1286 4.0606L6.25925 3.66495ZM7.5189 2.41711L7.1065 2.47658C7.13293 2.65987 7.27716 2.80372 7.46051 2.82967L7.5189 2.41711ZM7.8301 5.29584C7.8301 7.01127 6.42522 8.40859 4.68393 8.40859V9.24192C6.87804 9.24192 8.66343 7.4789 8.66343 5.29584H7.8301ZM4.68393 8.40859C2.94264 8.40859 1.53776 7.01127 1.53776 5.29584H0.704427C0.704427 7.4789 2.48982 9.24192 4.68393 9.24192V8.40859ZM1.53776 5.29584C1.53776 3.58042 2.94264 2.1831 4.68393 2.1831V1.34977C2.48982 1.34977 0.704427 3.11279 0.704427 5.29584H1.53776ZM6.04868 5.29584C6.04868 6.03665 5.44137 6.64388 4.68393 6.64388V7.47722C5.89419 7.47722 6.88201 6.50428 6.88201 5.29584H6.04868ZM4.68393 6.64388C3.92649 6.64388 3.31918 6.03665 3.31918 5.29584H2.48584C2.48584 6.50428 3.47367 7.47722 4.68393 7.47722V6.64388ZM3.31918 5.29584C3.31918 4.55504 3.92649 3.94781 4.68393 3.94781V3.11447C3.47367 3.11447 2.48584 4.08741 2.48584 5.29584H3.31918ZM5.96526 3.3689L4.39069 4.92869L4.97716 5.52072L6.55173 3.96093L5.96526 3.3689ZM8.32786 2.27708L6.91075 3.68089L7.49722 4.27292L8.91433 2.8691L8.32786 2.27708ZM6.23757 3.02508L7.65468 1.62127L7.06821 1.02924L5.6511 2.43306L6.23757 3.02508ZM7.33463 3.58125L6.38989 3.26929L6.1286 4.0606L7.07334 4.37256L7.33463 3.58125ZM6.65416 3.53206L6.33924 2.59619L5.54942 2.86195L5.86434 3.79783L6.65416 3.53206ZM6.94904 1.38473L7.1065 2.47658L7.9313 2.35764L7.77384 1.26578L6.94904 1.38473ZM7.46051 2.82967L8.56271 2.98565L8.67948 2.16054L7.57728 2.00456L7.46051 2.82967Z"
                              fill="#1E3A8A"
                            />
                          </svg>
                          <span className="text-sm">Deadline:</span>
                        </div>
                        <span className="group-hover:font-semibold transition-all duration-300">
                          {new Date(assignment.deadline).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            }
                          )}{" "}
                          -{" "}
                          {new Date(assignment.deadline).toLocaleTimeString(
                            "id-ID",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="w-full flex flex-row justify-between items-center gap-2 mt-2">
                    {assignment.is_uploaded ? (
                      <span className="text-sm bg-[#327B1E]/15 text-[#327B1E] px-2 py-1 transition-all duration-300 hover:bg-[#327B1E]/25 hover:font-medium">
                        Sudah Dikumpulkan
                      </span>
                    ) : (
                      <span className="text-sm bg-[#ED3E3E]/15 text-[#ED3E3E] px-2 py-1 transition-all duration-300 hover:bg-[#ED3E3E]/25 hover:font-medium">
                        Belum Dikumpulkan
                      </span>
                    )}

                    {new Date(assignment.deadline) >= today && (
                      <Link
                        href={`/dashboard/student/classroom/${assignment.classroom.id}/assignment/${assignment.id}`}
                        className="flex py-1 px-4 bg-[#1E3A8A] text-white rounded-[8px] transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
                      >
                        Buka{" "}
                        <span className="transition-transform duration-300 inline-block group-hover:translate-x-1">
                          &gt;
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-gray-500 italic">Belum ada tugas.</div>
            )}
          </div>
        </div>
        {/* Informations */}
        <div className="lg:w-auto">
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
            Informations
          </h3>
          <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
            {/* Information Item */}
            {informations?.length ? (
              informations?.map((information, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 p-3 mb-3 border rounded-lg hover:shadow-md transition-all duration-300 bg-white"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-blue1 font-medium px-2 py-1 bg-blue-50 rounded-md">
                      {information.name_classroom}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(information.created_at).toLocaleDateString(
                        "id-ID",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>
                  <h4 className="font-semibold text-md text-gray-800">
                    {information.title}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {information.description
                      .split(/(\bhttps?:\/\/\S+\b|\bwww\.\S+\b)/)
                      .map((part, i) => {
                        // Check if this part matches a URL pattern
                        if (/^(https?:\/\/|www\.)\S+$/.test(part)) {
                          const url = part.startsWith("www.")
                            ? `https://${part}`
                            : part;
                          return (
                            <a
                              key={i}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1"
                            >
                              {part}
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M10 6H6C4.89543 6 4 6.89543 4 8V18C4 19.1046 4.89543 20 6 20H16C17.1046 20 18 19.1046 18 18V14M14 4H20M20 4V10M20 4L10 14"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </a>
                          );
                        }
                        return part;
                      })}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-gray-500 italic">Belum ada informasi.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentPage;
