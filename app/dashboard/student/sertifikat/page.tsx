"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import React, { useEffect, useState } from "react";
import { timeNow } from "@/app/lib/timeNow";
import { getAllCertificate } from "@/app/api/student/course";
import Link from "next/link";

const StudentSertifikatPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchCertificate, setSearchCertificate] = useState("");
  const [allCertificate, setAllCertificate] = useState([
    {
      id: 0,
      course: {
        id: 0,
        image: "",
        background_image: "",
        title: "",
        level: "",
        category: "",
      },
      certificate_url: "",
      certificate_url_download: "",
      created_at: "",
    },
  ]);

  const fetchData = async (searchCertificate) => {
    const responseAllCertificate = await getAllCertificate(searchCertificate);
    setAllCertificate(responseAllCertificate.data);
  };

  useEffect(() => {
    try {
      fetchData(searchCertificate);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  }, [searchCertificate]);

  const today = timeNow();

  const dataBreadcrumb = [{ text: "Sertifikat" }];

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
        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-semibold">Sertifikat</h1>
          <p className="text-sm text-neutral3">
            Dapatkan sertifikat setelah menyelesaikan semua modul dan ujian pada
            path ini.
          </p>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Cari sertifikat..."
              className="border rounded-lg p-2 pr-10 w-full"
              onChange={(e) => setSearchCertificate(e.target.value)}
              value={searchCertificate}
            />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
          {allCertificate.map((certificate) => (
            <div
              key={certificate.id}
              className="w-full bg-white rounded-lg border p-4 flex flex-col gap-2 hover:shadow-md transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-base font-medium">
                    {certificate.course.title}
                  </h2>
                  <p className="text-sm text-neutral3 mt-1">
                    Pengenalan Web Development
                  </p>
                </div>
                <span className="text-sm text-neutral3">
                  {certificate.created_at}
                </span>
              </div>

              <div className="flex justify-end mt-2">
                <Link
                  href={certificate.certificate_url ?? "#"}
                  className={`bg-[#1E3A8A] text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors duration-300 flex items-center gap-1 text-sm`}
                >
                  Download
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* <div className="flex flex-col gap-2">
          <h1 className="text-lg font-semibold">Sertifikat</h1>
          <p className="text-sm text-neutral3">
            Dapatkan sertifikat setelah menyelesaikan semua modul dan ujian pada
            path ini.
          </p>
        </div>

        <div className="flex justify-between items-center mb-4">
          <input
            type="text"
            placeholder="Cari sertifikat..."
            className="border rounded-lg p-2 w-full max-w-md"
          />
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg ml-4">
            Download Semua
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
          {allPathData.map((path) => (
            <div
              key={path.id}
              className="w-full min-h-[200px] bg-white rounded-lg shadow-sm p-4 flex flex-col gap-2"
            >
              <img
                src={path.image}
                alt={path.name}
                className="w-full h-[100px] object-cover rounded-lg"
              />
              <h2 className="text-base font-semibold">{path.name}</h2>
              <p className="text-sm text-neutral3">
                Asal: {path.type_path === "free" ? "Gratis" : "Berbayar"}
              </p>
              <p className="text-sm text-neutral3">
                Sertifikat: {path.name} Completion
              </p>
              <p className="text-sm text-neutral3">Tanggal: {today}</p>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg mt-auto">
                Download Sertifikat
              </button>
            </div>
          ))}
        </div> */}
      </div>
    </>
  );
};

export default StudentSertifikatPage;
