"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Header from "./component/general/Header";
import Footer from "./component/general/Footer";
import {
  getFaqs,
  getHomeListPath,
  getHomePathDetail,
  getStatistics,
  getTestimonies,
} from "./api/homePage";

const useSmoothScroll = (initialDirection: "right" | "left") => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollDirection, setScrollDirection] = useState<"right" | "left">(
    initialDirection
  );

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;

    if (scrollContainer) {
      const smoothScroll = () => {
        if (scrollDirection === "right") {
          if (
            scrollContainer.scrollLeft >=
            scrollContainer.scrollWidth - scrollContainer.clientWidth
          ) {
            setScrollDirection("left");
          } else {
            scrollContainer.scrollBy({ left: 1, behavior: "smooth" });
          }
        } else {
          if (scrollContainer.scrollLeft <= 0) {
            setScrollDirection("right");
          } else {
            scrollContainer.scrollBy({ left: -1, behavior: "smooth" });
          }
        }
      };

      const interval = setInterval(smoothScroll, 30);
      return () => clearInterval(interval);
    }
  }, [scrollDirection, initialDirection]);

  return scrollContainerRef;
};

const HomePage = () => {
  const scrollContainerRef = useSmoothScroll("right");
  // const scrollContainerRefTwo = useSmoothScroll("left");

  // useEffect(() => {
  //   // Set initial scroll position for the second container
  //   if (scrollContainerRefTwo.current) {
  //     scrollContainerRefTwo.current.scrollLeft =
  //       scrollContainerRefTwo.current.scrollWidth -
  //       scrollContainerRefTwo.current.clientWidth;
  //   }
  // }, [scrollContainerRefTwo]);

  // FAQ Open and Close
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const [statistics, setStatistics] = useState({
    total_students: 0,
    total_five_stars: 0,
    total_courses: 0,
  });
  const [testimonies, setTestimonies] = useState([
    {
      id: 0,
      title: "",
      comment: "",
      rating: 0,
      student_name: "",
    },
  ]);
  const [faqs, setFaqs] = useState([
    {
      id: 0,
      question: "",
      answer: "",
    },
  ]);
  const [listPaths, setListPaths] = useState([
    {
      id: 0,
      name: "",
      description: "",
      image: "",
    },
  ]);
  const [pathDetail, setPathDetail] = useState({
    id: 0,
    name: "",
    description: "",
    course_count: 0,
    classroom_count: 0,
    student_count: 0,
    courses: [
      {
        id: 0,
        image: "",
        level: "",
        title: "",
        rating: 0,
        brief_description: "",
        student_count: 0,
      },
    ],
  });
  const [activeIdPath, setActiveIdPath] = useState(1);

  const handleActivePath = (id: number) => {
    setActiveIdPath(id);
  };

  useEffect(() => {
    const fetchData = async () => {
      // Response Statistics
      const responseStatistics = await getStatistics();
      setStatistics(responseStatistics.data);
      // Response Testimonies
      const responseTestimonies = await getTestimonies();
      setTestimonies(responseTestimonies.data);
      // Response FAQs
      const responseFaqs = await getFaqs();
      setFaqs(responseFaqs.data);
      // Response List Paths
      const responseListPaths = await getHomeListPath();
      setListPaths(responseListPaths.data);
      // Response Path Detail
      const responsePathDetail = await getHomePathDetail(activeIdPath);
      setPathDetail(responsePathDetail.data);
    };
    fetchData();
  }, [activeIdPath]);

  const pathNavRef = useRef<HTMLDivElement>(null);

  const pathNavScrollLeft = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({
        left: -224,
        behavior: "smooth",
      });
    }
  };

  const pathNavScrollRight = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({
        left: 224,
        behavior: "smooth",
      });
    }
  };

  const courseRef = useRef<HTMLDivElement>(null);

  const courseScrollLeft = () => {
    if (courseRef.current) {
      courseRef.current.scrollBy({
        left: -224,
        behavior: "smooth",
      });
    }
  };

  const courseScrollRight = () => {
    if (courseRef.current) {
      courseRef.current.scrollBy({
        left: 224,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="bg-white z-50">
      <Header />

      <main className="w-full px-5 md:px-4 py-4 min-h-screen">
        <article className="max-w-5xl mx-auto my-2 lg:my-10 2xl:my-12 flex flex-col-reverse md:flex-row justify-between items-center gap-6 md:gap-10 text-center md:text-left">
          <div className="flex flex-col gap-4 md:gap-6 items-center md:items-start">
            <div>
              <p className="font-medium text-primary1">Mari Belajar</p>
              <h1 className="font-bold text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
                Mengubah{" "}
                <strong className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
                  Ide
                </strong>{" "}
                Menjadi{" "}
                <strong className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
                  Kode
                </strong>
              </h1>
            </div>
            <p className="text-neutral1 text-sm md:text-base">
              Ayo mulai petualangan belajarmu bersama kami!
            </p>
            <Link
              href={"/masuk"}
              className="w-max mt-4 bg-primary1 text-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              Mulai Belajar
            </Link>
          </div>

          <Image
            src={"/img/bengkod3.png"}
            alt={"Home Image"}
            width={380}
            height={380}
            className="w-[90%] lg:w-[80%]"
          />
        </article>

        {/* Statistik singkat */}
        <article className="max-w-[90%] md:max-w-2xl lg:max-w-4xl mx-auto my-10 md:my-10 2xl:my-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 lg:gap-12 2xl:gap-16">
          {/* Total Mahasiswa */}
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 fill-blue-600 p-4 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="40px"
                viewBox="0 -960 960 960"
                width="40px"
              >
                <path d="M242-249q-20-11-31-29.5T200-320v-192l-96-53q-11-6-16-15t-5-20q0-11 5-20t16-15l338-184q9-5 18.5-7.5T480-829q10 0 19.5 2.5T518-819l381 208q10 5 15.5 14.5T920-576v256q0 17-11.5 28.5T880-280q-17 0-28.5-11.5T840-320v-236l-80 44v192q0 23-11 41.5T718-249L518-141q-9 5-18.5 7.5T480-131q-10 0-19.5-2.5T442-141L242-249Zm238-203 274-148-274-148-274 148 274 148Zm0 241 200-108v-151l-161 89q-9 5-19 7.5t-20 2.5q-10 0-20-2.5t-19-7.5l-161-89v151l200 108Zm0-241Zm0 121Zm0 0Z" />
              </svg>
            </div>
            <div>
              <strong className="text-3xl text-blue-600">
                {statistics.total_students}+
              </strong>
              <p className="text-neutral1 font-medium">Mahasiswa</p>
            </div>
          </div>

          {/* Total Rating Bintang 5 */}
          <div className="flex flex-row-reverse md:flex-row items-center gap-4">
            <div className="bg-yellow-100 fill-yellow-500 p-4 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="40px"
                viewBox="0 -960 960 960"
                width="40px"
              >
                <path d="m354-287 126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143Zm126 18L314-169q-11 7-23 6t-21-8q-9-7-14-17.5t-2-23.5l44-189-147-127q-10-9-12.5-20.5T140-571q4-11 12-18t22-9l194-17 75-178q5-12 15.5-18t21.5-6q11 0 21.5 6t15.5 18l75 178 194 17q14 2 22 9t12 18q4 11 1.5 22.5T809-528L662-401l44 189q3 13-2 23.5T690-171q-9 7-21 8t-23-6L480-269Zm0-201Z" />
              </svg>
            </div>
            <div>
              <strong className="text-3xl text-yellow-500">
                {statistics.total_five_stars}+
              </strong>
              <p className="text-neutral1 font-medium">Bintang 5</p>
            </div>
          </div>

          {/* Total Kursus */}
          <div className="flex items-center gap-4">
            <div className="bg-red-100 fill-red-600 p-4 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="40px"
                viewBox="0 -960 960 960"
                width="40px"
              >
                <path d="M440-400h80q17 0 28.5-11.5T560-440q0-17-11.5-28.5T520-480h-80q-17 0-28.5 11.5T400-440q0 17 11.5 28.5T440-400Zm0-120h240q17 0 28.5-11.5T720-560q0-17-11.5-28.5T680-600H440q-17 0-28.5 11.5T400-560q0 17 11.5 28.5T440-520Zm0-120h240q17 0 28.5-11.5T720-680q0-17-11.5-28.5T680-720H440q-17 0-28.5 11.5T400-680q0 17 11.5 28.5T440-640ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-520q0-17 11.5-28.5T120-720q17 0 28.5 11.5T160-680v520h520q17 0 28.5 11.5T720-120q0 17-11.5 28.5T680-80H160Zm160-720v480-480Z" />
              </svg>
            </div>
            <div>
              <strong className="text-3xl text-red-600">
                {statistics.total_courses}+
              </strong>
              <p className="text-neutral1 font-medium">Kursus</p>
            </div>
          </div>
        </article>

        <article className="bg-[#EFF6FF] rounded-xl w-full py-10 2xl:py-20 mx-auto my-10 flex justify-between items-center gap-10">
          <div className="max-w-5xl mx-auto">
            {/* Judul dan Deskripsi Singkat */}
            <div className="md:max-w-[60%]">
              <p className="font-medium text-primary1">Kenapa kami?</p>
              <strong className="text-xl md:text-2xl lg:text-3xl font-semibold">
                Support Penuh Akan Kalian Dapatkan Jika Bergabung Dengan Kami
              </strong>
            </div>

            <div className="flex gap-10">
              <div className="mt-3 md:mt-4">
                {/* 1 */}
                <div className="flex items-center gap-3 md:gap-4 border-b py-4 md:py-6">
                  <div className="bg-orange-100 fill-orange-600 p-3 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="24px"
                      viewBox="0 -960 960 960"
                      width="24px"
                    >
                      <path d="M320-240 80-480l240-240 57 57-184 184 183 183-56 56Zm320 0-57-57 184-184-183-183 56-56 240 240-240 240Z" />
                    </svg>
                  </div>
                  <div>
                    <strong className="font-semibold text-base md:text-lg">
                      Proyek Koding Praktis
                    </strong>
                    <p className="text-neutral1 text-xs md:text-base">
                      Pengalaman ngoding langsung dengan proyek-proyek koding
                      yang relevan untuk meningkatkan keterampilanmu.
                    </p>
                  </div>
                </div>

                {/* 2 */}
                <div className="flex items-center gap-3 md:gap-4 border-b py-4 md:py-6">
                  <div className="bg-purple-100 fill-purple-600 p-3 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="24px"
                      viewBox="0 -960 960 960"
                      width="24px"
                    >
                      <path d="M266-634q6 6 14 6t14-6l52-52q6-6 6-14t-6-14l-52-52q-6-6-14-6t-14 6l-52 52q-6 6-6 14t6 14l52 52Zm214-26ZM160-400q-33 0-56.5-23.5T80-480v-360q0-33 23.5-56.5T160-920h640q33 0 56.5 23.5T880-840v360q0 33-23.5 56.5T800-400h-81q-17 0-28-11.5T680-440q0-17 11.5-28.5T720-480h80v-360H160v360h80q17 0 28.5 11.5T280-440q0 17-11.5 28.5T240-400h-80Zm500-280q25 0 42.5-17.5T720-740q0-25-17.5-42.5T660-800q-25 0-42.5 17.5T600-740q0 25 17.5 42.5T660-680ZM240-40q-17 0-28.5-11.5T200-80v-44q0-35 19.5-65t51.5-45q49-23 102-34.5T480-280q54 0 107 11.5T689-234q32 15 51.5 45t19.5 65v44q0 17-11.5 28.5T720-40H240Zm40-80h400v-4q0-12-7-22t-18-15q-42-19-86-29t-89-10q-45 0-89 10t-86 29q-11 5-18 15t-7 22v4Zm200-200q-58 0-99-41t-41-99q0-58 41-99t99-41q58 0 99 41t41 99q0 58-41 99t-99 41Zm0-80q25 0 42.5-17.5T540-460q0-25-17.5-42.5T480-520q-25 0-42.5 17.5T420-460q0 25 17.5 42.5T480-400Zm0-60Zm0 340Z" />
                    </svg>
                  </div>
                  <div>
                    <strong className="font-semibold text-base md:text-lg">
                      Live Class Interaktif
                    </strong>
                    <p className="text-neutral1 text-xs md:text-base">
                      Bergabunglah dalam kelas langsung yang interaktif untuk
                      belajar dari instruktur terbaik.
                    </p>
                  </div>
                </div>

                {/* 3 */}
                <div className="flex items-center gap-3 md:gap-4 border-b py-4 md:py-6">
                  <div className="bg-cyan-100 fill-cyan-600 p-3 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="24px"
                      viewBox="0 -960 960 960"
                      width="24px"
                    >
                      <path d="M40-272q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v32q0 33-23.5 56.5T600-160H120q-33 0-56.5-23.5T40-240v-32Zm800 112H738q11-18 16.5-38.5T760-240v-40q0-44-24.5-84.5T666-434q51 6 96 20.5t84 35.5q36 20 55 44.5t19 53.5v40q0 33-23.5 56.5T840-160ZM360-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm400-160q0 66-47 113t-113 47q-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113ZM120-240h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0 320Zm0-400Z" />
                    </svg>
                  </div>
                  <div>
                    <strong className="font-semibold text-base md:text-lg">
                      Dukungan 1-on-1
                    </strong>
                    <p className="text-neutral1 text-xs md:text-base">
                      Kami memberikan dukungan pribadi untuk membantu kamu
                      mencapai tujuan belajarmu.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* 

              Suggestion: please use a professional and context-appropriate image. 
              It's best to avoid images that place too much emphasis on personal appearance.
              
              */}

              <Image
                src={"/img/bengkod5.png"}
                alt="bengkod"
                width={310}
                height={310}
                className="h-max hidden md:block"
              />
            </div>
          </div>
        </article>

{/* Overview Kursus di Bengkel Koding */}
{/* Overview Kursus di Bengkel Koding */}
<article className="max-w-5xl py-10 mx-auto">
  <div className="mb-6">
    <p className="font-medium text-primary1">Mulai belajar</p>
    <h3 className="font-semibold text-xl md:text-2xl lg:text-3xl">Eksplor Kursus Kami</h3>
  </div>

  {/* ===== MOBILE: Tabs horizontal ===== */}
  <div className="flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-white md:hidden">
    {/* Tabs scroll */}
    <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 py-3 border-b border-gray-100">
      {listPaths.map((path) => (
        <button
          key={path.id}
          onClick={() => handleActivePath(path.id)}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 whitespace-nowrap ${
            path.id === pathDetail.id
              ? "bg-primary1 text-white border-primary1"
              : "bg-white text-neutral2 border-gray-200"
          }`}
        >
          {path.name}
        </button>
      ))}
    </div>

    {/* Konten mobile */}
    {pathDetail.id === 0 ? (
      <div className="p-4 animate-pulse">
        <div className="h-5 w-40 bg-gray-200 rounded mb-3" />
        <div className="h-3 w-full bg-gray-100 rounded mb-2" />
        <div className="flex gap-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-44 border border-gray-100 rounded-xl overflow-hidden">
              <div className="h-24 bg-gray-100" />
              <div className="p-3">
                <div className="h-4 w-3/4 bg-gray-100 rounded mb-2" />
                <div className="h-3 w-1/2 bg-gray-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : (
      <div className="p-4">
        {/* Header path */}
        <h4 className="text-base font-semibold text-neutral1 mb-2">{pathDetail.name}</h4>
        <div className="flex flex-wrap gap-3 mb-3">
          <span className="flex items-center gap-1 text-xs text-neutral2 font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" className="fill-neutral2">
              <path d="M440-400h80q17 0 28.5-11.5T560-440q0-17-11.5-28.5T520-480h-80q-17 0-28.5 11.5T400-440q0 17 11.5 28.5T440-400Zm0-120h240q17 0 28.5-11.5T720-560q0-17-11.5-28.5T680-600H440q-17 0-28.5 11.5T400-560q0 17 11.5 28.5T440-520Zm0-120h240q17 0 28.5-11.5T720-680q0-17-11.5-28.5T680-720H440q-17 0-28.5 11.5T400-680q0 17 11.5 28.5T440-640ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Z" />
            </svg>
            {pathDetail.course_count} Kursus
          </span>
          <span className="flex items-center gap-1 text-xs text-neutral2 font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" className="fill-neutral2">
  <path d="M240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v640q0 33-23.5 56.5T720-80H240Zm0-80h480v-640h-80v245q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555v-245H240v640Zm0 0v-640 640Zm200-395q0 12 10.5 17.5t20.5-.5l49-30q10-6 20.5-6t20.5 6l49 30q10 6 20 .5t10-17.5q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555Z" />
</svg>
            {pathDetail.classroom_count} Kelas
          </span>
          <span className="flex items-center gap-1 text-xs text-neutral2 font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" className="fill-neutral2">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            {pathDetail.student_count} Mahasiswa
          </span>
        </div>
        <p className="text-xs text-neutral2 leading-relaxed mb-4 pb-3 border-b border-gray-100">
          {pathDetail.description}
        </p>

        {/* Horizontal scroll cards */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {pathDetail.courses.map((course) => (
            <Link
              key={course.id}
              href={`/kursus/${course.id}`}
              className="flex-shrink-0 w-44 border border-gray-200 rounded-xl overflow-hidden bg-white"
            >
              <div className="relative">
                <Image
                  src={course.image}
                  alt={course.title}
                  width={176}
                  height={88}
                  className="w-full h-24 object-cover"
                />
                <span
                  className={`absolute top-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    course.level === "Pemula"
                      ? "bg-green-100 text-green-800"
                      : course.level === "Menengah"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {course.level}
                </span>
              </div>
              <div className="p-3">
                <p className="text-xs font-semibold text-neutral1 leading-snug mb-2 line-clamp-2">
                  {course.title}
                </p>
                <div className="flex items-center gap-3 mb-1">
                  <span className="flex items-center gap-1 text-[11px] text-neutral2">
                    <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 0 24 24" width="12px" className="fill-blue-500">
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                    </svg>
                    {course.student_count}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-neutral2">
                    <svg xmlns="http://www.w3.org/2000/svg" height="12px" viewBox="0 0 24 24" width="12px" className="fill-yellow-500">
                      <path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z" />
                    </svg>
                    {course.rating}
                  </span>
                </div>
                <p className="text-[11px] text-neutral3 leading-relaxed line-clamp-2">
                  {course.brief_description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    )}
  </div>

  {/* ===== DESKTOP: Sidebar + Grid (hidden di mobile) ===== */}
  <div className="hidden md:flex border border-gray-200 rounded-xl overflow-hidden bg-white">
    {/* Sidebar navigasi path */}
    <aside className="w-52 shrink-0 border-r border-gray-200 p-2 flex flex-col max-h-[480px]">
      <p className="text-[11px] text-neutral3 font-medium tracking-wider px-3 py-2 shrink-0">
        LEARNING PATH
      </p>
      <nav className="flex flex-col gap-0.5 overflow-y-auto no-scrollbar">
        {listPaths.map((path) => (
          <button
            key={path.id}
            onClick={() => handleActivePath(path.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150 w-full ${
              path.id === pathDetail.id
                ? "bg-blue-50 text-primary1"
                : "text-neutral1 hover:bg-gray-50"
            }`}
          >
            <div
              className="w-8 h-8 rounded-md shrink-0 bg-no-repeat bg-cover bg-center"
              style={{ backgroundImage: `url(${path.image})` }}
            />
            <p
              className={`text-sm font-medium leading-tight truncate ${
                path.id === pathDetail.id ? "text-primary1" : "text-neutral1"
              }`}
            >
              {path.name}
            </p>
          </button>
        ))}
      </nav>
    </aside>

    {/* Konten utama */}
    <div className="flex-1 p-5 min-w-0">
      {pathDetail.id === 0 ? (
        <div className="animate-pulse">
          <div className="h-5 w-32 bg-gray-200 rounded mb-3" />
          <div className="flex gap-4 mb-4">
            <div className="h-4 w-20 bg-gray-100 rounded" />
            <div className="h-4 w-20 bg-gray-100 rounded" />
            <div className="h-4 w-24 bg-gray-100 rounded" />
          </div>
          <div className="h-3 w-full bg-gray-100 rounded mb-2" />
          <div className="h-3 w-4/5 bg-gray-100 rounded mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="h-24 bg-gray-100" />
                <div className="p-3">
                  <div className="h-4 w-3/4 bg-gray-100 rounded mb-2" />
                  <div className="h-3 w-1/2 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <h4 className="text-lg font-semibold text-neutral1 mb-2">{pathDetail.name}</h4>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className="fill-neutral1">
                  <path d="M440-400h80q17 0 28.5-11.5T560-440q0-17-11.5-28.5T520-480h-80q-17 0-28.5 11.5T400-440q0 17 11.5 28.5T440-400Zm0-120h240q17 0 28.5-11.5T720-560q0-17-11.5-28.5T680-600H440q-17 0-28.5 11.5T400-560q0 17 11.5 28.5T440-520Zm0-120h240q17 0 28.5-11.5T720-680q0-17-11.5-28.5T680-720H440q-17 0-28.5 11.5T400-680q0 17 11.5 28.5T440-640ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-520q0-17 11.5-28.5T120-720q17 0 28.5 11.5T160-680v520h520q17 0 28.5 11.5T720-120q0 17-11.5 28.5T680-80H160Zm160-720v480-480Z" />
                </svg>
                <p className="text-neutral1 font-medium text-xs md:text-sm">{pathDetail.course_count} Kursus</p>
              </div>
              <div className="flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className="fill-neutral1">
  <path d="M240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v640q0 33-23.5 56.5T720-80H240Zm0-80h480v-640h-80v245q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555v-245H240v640Zm0 0v-640 640Zm200-395q0 12 10.5 17.5t20.5-.5l49-30q10-6 20.5-6t20.5 6l49 30q10 6 20 .5t10-17.5q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555Z" />
</svg>
                <p className="text-neutral1 font-medium text-xs md:text-sm">{pathDetail.classroom_count} Kelas</p>
              </div>
              <div className="flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-neutral1">
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                </svg>
                <p className="text-neutral1 font-medium text-xs md:text-sm">{pathDetail.student_count} Mahasiswa</p>
              </div>
            </div>
            <p className="text-xs md:text-sm text-neutral2 mt-3 pt-3 border-t border-gray-100 leading-relaxed">
              {pathDetail.description}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {pathDetail.courses.map((course) => (
              <Link
                key={course.id}
                href={`/kursus/${course.id}`}
                className="border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-all duration-150 bg-white"
              >
                <div className="relative">
                  <Image
                    src={course.image}
                    alt={course.title}
                    width={240}
                    height={120}
                    className="w-full h-24 object-cover"
                  />
                  <span
                    className={`absolute top-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      course.level === "Pemula"
                        ? "bg-green-100 text-green-800"
                        : course.level === "Menengah"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {course.level}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-neutral1 leading-snug mb-2">{course.title}</p>
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="flex items-center gap-1 text-[11px] text-neutral2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" className="fill-blue-500">
                        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                      </svg>
                      {course.student_count}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-neutral2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" className="fill-yellow-500">
                        <path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z" />
                      </svg>
                      {course.rating}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral3 leading-relaxed line-clamp-2">{course.brief_description}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  </div>
</article>

        {/* Tentang Bengkel Koding */}
        <article
          className="max-w-5xl bg-primary1 text-white rounded-xl p-6 2xl:p-10 mx-auto my-10 2xl:mb-20 bg-no-repeat bg-cover"
          style={{ backgroundImage: "url('/img/h6-large.png')" }}
        >
          <div className="lg:w-[60%] flex flex-col gap-4">
            <div className="w-max p-4 bg-white bg-opacity-80 gap-2 rounded-md">
              <Image
                src={"/logo/bengkelkoding-text.png"}
                alt="Bengkod"
                width={100}
                height={100}
              />
            </div>
            <strong className="text-lg md:text-xl font-semibold">
              Kenal lebih dekat dengan Bengkel Koding!
            </strong>
            <p className="text-sm md:text-base">
              Program ini adalah inisiatif dari{" "}
              <i>
                Program Studi Teknik Informatika Universitas Dian Nuswantoro
              </i>{" "}
              yang bertujuan untuk membantu mahasiswa memahami dunia teknologi.
              Kami menyediakan materi pembelajaran, pelatihan praktis, dan
              dukungan untuk membantu dalam pengembangan skill dibidang yang
              diminati.
            </p>
          </div>
        </article>

        {/* Testimoni Mahasiswa */}
        <article
          className="w-full rounded-xl bg-primary5 mx-auto my-2 lg:my-10 2xl:my-12 flex flex-col justify-between items-center gap-6 py-10 2xl:py-20 bg-no-repeat bg-cover"
          style={{ backgroundImage: "url('/img/bg-testimoni.png')" }}
        >
          <h3 className="text-xl lg:text-2xl font-semibold">
            Testimoni Mahasiswa
          </h3>
          <div className="w-full overflow-hidden flex flex-col gap-3 lg:gap-4">
            {/* Testimoni Atas */}
            <div
              ref={scrollContainerRef}
              className="flex gap-3 lg:gap-4 overflow-x-auto no-scrollbar"
            >
              {testimonies.map((t, index) => (
                <div
                  key={index}
                  className="min-w-80 text-neutral1 bg-white p-4 rounded-lg flex flex-col justify-between"
                >
                  {/* feedback */}
                  <div className="mb-4">
                    <strong className="text-sm md:text-lg">{t.title}</strong>
                    <p className="text-xs md:text-sm">{t.comment}</p>
                  </div>
                  {/* mahasiswa */}
                  <div className="text-xs text-right flex justify-between items-center">
                    <strong className="flex gap-1 items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        enableBackground="new 0 0 24 24"
                        height="18px"
                        viewBox="0 0 24 24"
                        width="18px"
                        className="fill-secondary1 h-max"
                      >
                        <g>
                          <path d="M0 0h24v24H0V0z" fill="none" />
                          <path d="M0 0h24v24H0V0z" fill="none" />
                        </g>
                        <g>
                          <path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z" />
                        </g>
                      </svg>
                      <p className="text-xs">{t.rating}</p>
                    </strong>
                    <strong className="text-xs">{t.student_name}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* FAQ */}
        <article className="max-w-5xl mx-auto my-2 lg:my-10 2xl:my-12 flex flex-col justify-between items-center py-10 2xl:py-20 gap-6">
          <h3 className="text-xl lg:text-2xl font-semibold text-center">
            Pertanyaan yang Sering Ditanyakan
          </h3>
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-2">
            {faqs.map((f, index) => (
              <button
                key={index}
                onClick={() => toggleFAQ(index)}
                className="h-max w-full text-left py-4 px-6 bg-white rounded-lg cursor-pointer focus:shadow-[rgba(7,_65,_210,_0.1)_0px_4px_10px] hover:shadow-[rgba(7,_65,_210,_0.1)_0px_4px_10px] transition-all ease-in-out duration-200"
              >
                {/* pertanyaan */}
                <div className="flex justify-between items-center gap-2">
                  <strong className="font-semibold text-neutral1 text-sm md:text-base">
                    {f.question}
                  </strong>
                  <div className="w-8 h-8">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="30px"
                      viewBox="0 0 24 24"
                      width="30px"
                      className={`fill-neutral1 w-8 h-8 transform transition-transform duration-200 ${
                        openIndex === index ? "rotate-180" : ""
                      }`}
                    >
                      <path d="M0 0h24v24H0V0z" fill="none" />
                      <path d="M8.71 11.71l2.59 2.59c.39.39 1.02.39 1.41 0l2.59-2.59c.63-.63.18-1.71-.71-1.71H9.41c-.89 0-1.33 1.08-.7 1.71z" />
                    </svg>
                  </div>
                </div>
                {/* jawaban */}
                <div
                  className={`overflow-hidden transition-max-height duration-300 ease-in-out ${
                    openIndex === index ? "max-h-screen" : "max-h-0"
                  }`}
                >
                  <p className="text-neutral2 pt-4 text-xs md:text-sm">
                    {f.answer}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
