"use client";
import { getAdminCourse } from "@/app/api/admin/course";
import { marked } from "marked";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

const DetailKursusPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const url = usePathname();
  const segments = url.split("/"); // Split the URL by '/'
  const courseId = segments[segments.indexOf("kursus") + 1];

  const [course, setCourse] = useState({
    id: 0,
    title: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    description: "",
    brief_description: "",
    tools: "",
    teaching_method: "",
    level: "",
    category: "",
  });

  const fetchData = async () => {
    try {
      // Response courses
      const responseCourse = await getAdminCourse(courseId);
      setCourse(responseCourse.data);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toolsArray = (tools: string) => {
    const data = tools?.split(", ");
    return data?.map((d, index) => (
      <p
        key={index}
        className="text-xs bg-primary5 text-primary1 px-2 py-0.5 rounded-sm"
      >
        {d}
      </p>
    ));
  };

  if (isLoading) {
    return (
      <div className="bg-[#f7f9fa]">
        <div className="max-w-5xl mx-auto px-2 lg:px-4 py-4 min-h-screen">
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg mb-6 md:mb-8" />
          <div className="mx-auto grid lg:max-w-screen-lg grid-cols-1 gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
            <div className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div>
      <section
        className="relative px-4 lg:px-6 py-8 lg:py-6 bg-no-repeat bg-cover"
        style={{ backgroundImage: `url("/img/bg-detail-kelas.png")` }}
      >
        <div className="absolute inset-0 bg-black opacity-[0.03]" />

        <div className="relative max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Main Content Area */}
            <div className="lg:col-span-2">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Course Image */}
                <div className="lg:flex-shrink-0">
                  <Image
                    src={course.image}
                    alt={course.title}
                    width={800}
                    height={500}
                    className="w-full lg:w-60 h-40 lg:h-48 object-cover rounded-xl shadow-lg"
                  />
                </div>

                {/* Course Information */}
                <div className="flex-1 space-y-3">
                  {/* Level Badge */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-sm font-medium">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 -960 960 960"
                        className="fill-current"
                      >
                        <path d="M120-200q-17 0-28.5-11.5T80-240q0-17 11.5-28.5T120-280h200v-200q0-17 11.5-28.5T360-520h200v-200q0-17 11.5-28.5T600-760h240q17 0 28.5 11.5T880-720q0 17-11.5 28.5T840-680H640v200q0 17-11.5 28.5T600-440H400v200q0 17-11.5 28.5T360-200H120Z" />
                      </svg>
                      <span>{course.level}</span>
                    </div>
                  </div>

                  {/* Course Title */}
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight">
                    {course.title}
                  </h1>

                  {/* Tools Section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-gray-700">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                      </svg>
                      <span className="font-medium text-sm">
                        Tools yang digunakan:
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {toolsArray(course.tools)}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-gray-700">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 6v6l4 2" />
                      </svg>
                      <span className="font-medium text-sm">Deskripsi:</span>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                      {course.brief_description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Sidebar */}
            <div className="lg:col-span-1">
              <nav className="sticky top-4 p-5 rounded-xl bg-white/80 backdrop-blur-lg shadow-lg border border-white/20">
                <div className="space-y-2.5">
                  <h3 className="text-base font-semibold text-gray-900 mb-3 text-center">
                    Aksi Kursus
                  </h3>

                  <Link
                    href={`${course.id}/section`}
                    className="flex items-center justify-center gap-3 bg-primary1 text-white hover:bg-primary2 focus:ring-primary5 px-4 py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300 group"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="group-hover:scale-110 transition-transform"
                    >
                      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                    </svg>
                    List Section
                  </Link>

                  <Link
                    href={`${course.id}/edit`}
                    className="flex items-center justify-center gap-3 bg-neutral6 text-black hover:bg-neutral5 focus:ring-neutral5 border px-4 py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300 group"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="group-hover:scale-110 transition-transform"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit Kursus
                  </Link>

                  <Link
                    href={`${course.id}/exam`}
                    className="flex items-center justify-center gap-3 bg-amber-600 text-white hover:bg-amber-500 focus:ring-amber-300 px-4 py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300 group"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="group-hover:scale-110 transition-transform"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14,2 14,8 20,8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10,9 9,9 8,9" />
                    </svg>
                    Edit Exam
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        </div>
      </section>
      <section className="px-2 lg:px-4 py-4 w-full bg-white">
        <div id="deskripsi" className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row gap-10">
            {/* Deskripsi Utama */}
            <div id="deskripsi-utama" className="py-4 d:w-[60%] lg:w-[80%]">
              <div className="mb-4">
                <h4 className="mb-1 font-semibold">Author</h4>
                <h5 className="font-medium">{course.author}</h5>
              </div>
              <div className="mb-4">
                <h4 className="mb-1 font-semibold">Category</h4>
                <div className="text-neutral2 flex flex-wrap gap-1 mt-1">
                  {toolsArray(course.category)}
                </div>
              </div>
              <div className="mb-4">
                <h4 className="mb-1 font-semibold">URL Trailer</h4>
                <Link href={course.url_trailer} className="italic">
                  {course.url_trailer}
                </Link>
              </div>
              <div>
                <h4 className="mb-1 font-semibold">Deskripsi</h4>
                <div
                  dangerouslySetInnerHTML={{
                    __html: marked.parse(course.description) as string,
                  }}
                  className="prose prose-slate"
                />
              </div>
            </div>

            {/* Deskripsi Pelengkap */}
            <div id="deskripsi-pelengkap" className="md:w-[30%] xl:w-[40%]">
              {/* Metode Ajar */}
              <div className="py-4 text-neutral1">
                <h4 className="mb-1 font-semibold">Metode Ajar</h4>
                <div>
                  <h5 className="text-sm font-medium">Online Self Learning</h5>
                  <p className="text-sm mt-0.5 mb-2">
                    Anda tentukan sendiri berapa lama waktu yang akan digunakan
                    untuk belajar materi kelas ini selama masih aktif terdaftar
                    pada kelas.
                  </p>
                  <h5 className="text-sm font-medium">1on1 Asistensi</h5>
                  <p className="text-sm mt-0.5 mb-2">
                    Datang langsung ke H.6 sesuai dengan jadwal yang telah
                    ditentukan
                  </p>

                  <h5 className="text-sm font-medium">Evaluasi pembelajaran</h5>
                  <ol className="text-sm mt-0.5 mb-2">
                    <li>Studi kasus kursus</li>
                    <li>Ujian akhir kelas</li>
                    <li>Submission (proyek akhir)</li>
                  </ol>
                </div>
                <h5 className="text-sm font-medium">Tag</h5>
                <div className="text-neutral2 flex flex-wrap gap-1 mt-1">
                  {toolsArray(course.teaching_method)}
                </div>
              </div>

              {/* Spesifikasi */}
              <div className="py-4 text-neutral1">
                <h4 className="mb-1 font-semibold">
                  Spesifikasi Minimal Perangkat
                </h4>
                <p className="text-sm mb-2">
                  Kelas ini membutuhkan spesifikasi perangkat seperti berikut:
                </p>
                <div>
                  <h5 className="text-sm font-medium">RAM</h5>
                  <p className="text-sm mt-0.5 mb-2">4 GB (Rekomendasi 8 GB)</p>
                  <h5 className="text-sm font-medium">Layar</h5>
                  <p className="text-sm mt-0.5 mb-2">
                    1024 x 768 (Rekomendasi Full HD 1920 x 1080)
                  </p>
                  <h5 className="text-sm font-medium">Sistem Operasi</h5>
                  <p className="text-sm mt-0.5 mb-2">Windows, Linux, MacOS</p>
                  <h5 className="text-sm font-medium">Prosesor</h5>
                  <p className="text-sm mt-0.5">
                    Intel Core i3 (Rekomendasi Core i5 ke atas)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DetailKursusPage;
