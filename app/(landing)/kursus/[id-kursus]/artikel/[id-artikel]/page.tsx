"use client";
import {
  getDetailArticles2,
  getDetailExam,
  getHistoriesExam,
  getListArticles2,
} from "@/app/api/student/course";
import { marked } from "marked";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import dynamic from "next/dynamic";
import {
  getAdminDetailArticles,
  getAdminListArticles,
} from "@/app/api/admin/course";
import {
  getLectureDetailArticles,
  getLectureListArticles,
} from "@/app/api/dosen/courses";
import {
  getAssistantDetailArticles,
  getAssistantListArticles,
} from "@/app/api/assistant/courses";
import Button from "@/app/component/general/Button";
import { startExam } from "@/app/api/student/exam";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import { useMemo } from "react";
const copyIcon = `
<svg xmlns="http://www.w3.org/2000/svg" 
  width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
  viewBox="0 0 24 24">
  <rect x="9" y="9" width="13" height="13" rx="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4
          a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>
`;

const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  let language = "plaintext";
  let title: string | null = null;

  if (lang) {
    const match = lang.match(/^\w+/);
    if (match) {
      const detected = match[0];
      language = hljs.getLanguage(detected) ? detected : "plaintext";
    }

    const titleMatch = lang.match(/title="(.+?)"/);
    if (titleMatch) {
      title = titleMatch[1];
    }
  }

  let highlighted = "";
  try {
    highlighted = hljs.highlight(text, { language }).value;
  } catch {
    highlighted = hljs.highlightAuto(text).value;
  }

  const encoded = encodeURIComponent(text);
  const cleanText = text.trim().toLowerCase();

  const cliKeywords = ["npm", "yarn", "pnpm", "brew", "sudo"];

  const isCLI =
    ["bash", "shell", "sh"].includes(language) ||
    cliKeywords.some(cmd => cleanText.includes(cmd));

  if (isCLI) {
    return `
      <div class="terminal-block">
        <div class="terminal-header">
          <div class="terminal-left">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span class="title">${title ?? "Terminal"}</span>
          </div>

          <button class="copy-btn" data-code="${encoded}">
            ${copyIcon}
          </button>
        </div>

        <pre><code class="hljs language-${language}">${highlighted}</code></pre>
      </div>
    `;
  }

  if (title) {
    return `
      <div class="terminal-block">
        <div class="terminal-header">
          <div class="terminal-left">
          <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span class="title">${title}</span>
          </div>

          <button class="copy-btn" data-code="${encoded}">
            ${copyIcon}
          </button>
        </div>

        <pre><code class="hljs language-${language}">${highlighted}</code></pre>
      </div>
    `;
  }

  return `
    <div class="code-block">
      <button class="copy-btn" data-code="${encoded}">
        ${copyIcon}
      </button>

      <pre><code class="hljs language-${language}">${highlighted}</code></pre>
    </div>
  `;
};

const parseYoutube = (md: string) => {
  return md.replace(
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g,
    (match, url, id) => {
      return `
<div style="position:relative;width:100%;padding-bottom:56.25%;margin-top:16px;margin-bottom:16px;">
  <iframe
    src="https://www.youtube.com/embed/${id}"
    style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:8px;"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen>
  </iframe>
</div>
`;
    }
  );
};

const MarkdownReader = dynamic(
  () => import("@/app/component/general/MarkdownReader"),
  { ssr: false }
);

const ArticlesPage = () => {
  const user_role = Cookies.get("user_role");
  const current_classroom_id = Cookies.get("current_classroom_id");
  const url = usePathname();
  const pathParts = url.split("/");
  const idKursus = Number(pathParts[2]);
  const idArtikel = Number(pathParts[4]);

  const [contentMode, setContentMode] = useState(null);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const [listArticles, setListArticles] = useState({
    id: 0,
    title: "",
    course_progress: 0,
    sections: [
      {
        id: 0,
        name: "",
        sort_order: 0,
        articles: [
          {
            id: 0,
            title: "",
            sort_order: 0,
            completed: false,
          },
        ],
      },
    ],
  });
  const [detailArticle, setDetailArticle] = useState({
    id: 0,
    section_id: 0,
    title: "",
    content: "",
    sort_order: 0,
    next: {
      id: 0,
      name: "",
    },
    prev: {
      id: 0,
      name: "",
    },
  });

  const [detailExam, setDetailExam] = useState({
    id: 0,
    name: "Data Science Pemula",
    description:
      "Kursus ini akan mengajarkan Anda dasar-dasar data science, termasuk pemahaman tentang data, teknik dasar pemrograman Python, dan pembuatan model machine learning sederhana. Anda akan belajar bagaimana mengumpulkan, membersihkan, dan menganalisis data untuk membuat keputusan yang lebih baik berdasarkan data.",
  });

  const [historiesExam, setHistoriesExam] = useState<
    {
      id: number;
      duration_minutes: number;
      status: string;
      start_time: string;
      end_time: string;
      score: number;
      correct_answers: number;
      wrong_answers: number;
      date: string;
      result: string;
    }[]
  >([]);

  // Fungsi untuk memulai ujian
  const handleStartExam = () => {
    console.log("Memulai ujian...");
    try {
      startExam(idKursus);
      router.push(`/kursus/${idKursus}/exam`);
    } catch (error: any) {
      console.error(error);
      return;
    }
  };

  // Format tanggal ujian
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Hitung durasi pengerjaan dalam menit dan detik
  const calculateDuration = (
    startTime: string,
    endTime: string,
    date: string
  ) => {
    const start = new Date(`${date} ${startTime}`).getTime();
    const end = new Date(`${date} ${endTime}`).getTime();
    const durationMs = end - start;

    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);

    return `${minutes} menit ${seconds} detik`;
  };

  // Cek apakah ujian terakhir tidak lulus
  const lastExam = historiesExam[0];
  const isLastExamFailed = lastExam && lastExam.result !== "Lulus";

  // Hitung waktu tunggu sebelum dapat mengulang ujian (simulasi)
  const calculateWaitingTime = () => {
    if (!isLastExamFailed) return null;

    const lastExamEnd = new Date(`${lastExam.date} ${lastExam.end_time}`);
    const waitUntil = new Date(lastExamEnd.getTime() + 60 * 60 * 1000); // 60 menit setelah ujian terakhir
    const now = new Date();

    if (now > waitUntil) {
      return { canRetake: true, message: "Anda sudah dapat mengulang ujian" };
    } else {
      const diffMs = waitUntil.getTime() - now.getTime();
      const diffMins = Math.ceil(diffMs / 60000);
      return {
        canRetake: false,
        message: `Anda dapat mengulang ujian dalam ${diffMins} menit lagi`,
      };
    }
  };

  const waitingStatus = calculateWaitingTime();

  const [isNavVisible, setIsNavVisible] = useState(true);
  useEffect(() => {
    // Function to handle screen size check
    const handleResize = () => {
      const isSmallScreen = window.innerWidth < 768; // 768px is typical for tablets
      setIsNavVisible(!isSmallScreen); // Set to false for phones and tablets, true for larger screens
    };

    // Set visibility on initial load
    handleResize();

    // Add event listener to handle screen resizing
    window.addEventListener("resize", handleResize);

    // Clean up event listener on component unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [expandedSections, setExpandedSections] = useState(new Set());
  useEffect(() => {
    const handleCopy = (e: any) => {
      const target = e.target.closest(".copy-btn");
      if (!target) return;

      const code = decodeURIComponent(target.getAttribute("data-code"));
      navigator.clipboard.writeText(code);

      target.innerHTML = "✅";
      setTimeout(() => {
        target.innerHTML = copyIcon;
      }, 1000);
    };

    document.addEventListener("click", handleCopy);
    return () => document.removeEventListener("click", handleCopy);
  }, []);
  useEffect(() => {
    const storedNavVisible = localStorage.getItem("isNavVisible");
    const storedExpandedSections = localStorage.getItem("expandedSections");
    if (storedNavVisible !== null) {
      setIsNavVisible(JSON.parse(storedNavVisible));
    }
    if (storedExpandedSections !== null) {
      setExpandedSections(new Set(JSON.parse(storedExpandedSections)));
    }
  }, []);

  const toggleNavVisibility = () => {
    setIsNavVisible((prev) => {
      const newValue = !prev;
      localStorage.setItem("isNavVisible", JSON.stringify(newValue));
      return newValue;
    });
  };

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) => {
      const newExpandedSections = new Set(prev);
      if (newExpandedSections.has(sectionId)) {
        newExpandedSections.delete(sectionId);
      } else {
        newExpandedSections.add(sectionId);
      }
      localStorage.setItem(
        "expandedSections",
        JSON.stringify(Array.from(newExpandedSections))
      );
      return newExpandedSections;
    });
  };

  const fetchData = async () => {
    if (user_role === "admin" || user_role === "superadmin") {
      // Response List Articles
      const responseListArticles = await getAdminListArticles(idKursus);
      setListArticles(responseListArticles.data);
      // Response Detail Article
      const responseDetailArticle = await getAdminDetailArticles(
        idKursus,
        idArtikel
      );
      setDetailArticle(responseDetailArticle.data);
    } else if (user_role === "assistant") {
      // Response List Articles
      const responseListArticles = await getAssistantListArticles(idKursus);
      setListArticles(responseListArticles.data);
      // Response Detail Article
      const responseDetailArticle = await getAssistantDetailArticles(
        idKursus,
        idArtikel
      );
      setDetailArticle(responseDetailArticle.data);
    } else if (user_role === "lecture") {
      // Response List Articles
      const responseListArticles = await getLectureListArticles(idKursus);
      setListArticles(responseListArticles.data);
      // Response Detail Article
      const responseDetailArticle = await getLectureDetailArticles(
        idKursus,
        idArtikel
      );
      setDetailArticle(responseDetailArticle.data);
    } else {
      // Response List Articles
      const responseListArticles = await getListArticles2(idKursus);
      setListArticles(responseListArticles.data);

      if (idArtikel != 0) {
        setContentMode("article");
        // Response Detail Article
        const responseDetailArticle = await getDetailArticles2(
          idKursus,
          idArtikel
        );
        setDetailArticle(responseDetailArticle.data);
      } else {
        setContentMode("exam");
        // Response Detail Exam
        const responseDetailExam = await getDetailExam(idKursus);
        setDetailExam(responseDetailExam.data);

        const responseHistoriesExam = await getHistoriesExam(idKursus);
        setHistoriesExam(responseHistoriesExam.data);
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, [user_role, idKursus, idArtikel]);
  
const html = useMemo(() => {
  return marked.parse(parseYoutube(detailArticle.content), {
    renderer,
    breaks: true,
    gfm: true,
  }) as string;
}, [detailArticle.content]);
//const markdownToHtml = marked(parseYoutube(detailArticle.content));

  const renderIcon = (isCompleted: boolean) => {
    if (isCompleted) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="16px"
          viewBox="0 -960 960 960"
          width="16px"
          className="w-4 h-4 fill-green-600"
        >
          <path d="m382-354 339-339q12-12 28-12t28 12q12 12 12 28.5T777-636L410-268q-12 12-28 12t-28-12L182-440q-12-12-11.5-28.5T183-497q12-12 28.5-12t28.5 12l142 143Z" />
        </svg>
      );
    }
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="16px"
        viewBox="0 -960 960 960"
        width="16px"
        className="w-4 h-4"
      >
        <path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm240-120q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z" />
      </svg>
    );
  };

  const rolePaths = {
    student: `/dashboard/student/classroom/${current_classroom_id}`,
    lecture: `/dashboard/dosen/kelas/${current_classroom_id}`,
    assistant: `/dashboard/asisten/kelas/${current_classroom_id}`,
  };

  const router = useRouter();

  return (
    <div
      className="fixed scroll-smooth min-h-screen max-h-screen w-screen flex flex-col"
      data-color-mode="light"
    >
      <header className="flex-shrink-0 px-4 md:px-10 py-4 border-b flex justify-between items-center">
        <Link
          href={rolePaths[user_role] || `/dashboard/${user_role}/kursus`}
          className="w-max p-2 hover:bg-neutral5 text-black flex gap-2 rounded-sm items-center font-medium"
        >
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              fill="#000000"
            >
              <path d="m313-440 196 196q12 12 11.5 28T508-188q-12 11-28 11.5T452-188L188-452q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l264-264q11-11 27.5-11t28.5 11q12 12 12 28.5T508-715L313-520h447q17 0 28.5 11.5T800-480q0 17-11.5 28.5T760-440H313Z" />
            </svg>
          </div>
          <p>{listArticles.title}</p>
        </Link>
        <div className="block lg:hidden" onClick={toggleNavVisibility}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
          >
            <path d="M320-600q-17 0-28.5-11.5T280-640q0-17 11.5-28.5T320-680h480q17 0 28.5 11.5T840-640q0 17-11.5 28.5T800-600H320Zm0 160q-17 0-28.5-11.5T280-480q0-17 11.5-28.5T320-520h480q17 0 28.5 11.5T840-480q0 17-11.5 28.5T800-440H320Zm0 160q-17 0-28.5-11.5T280-320q0-17 11.5-28.5T320-360h480q17 0 28.5 11.5T840-320q0 17-11.5 28.5T800-280H320ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z" />
          </svg>
        </div>
      </header>
      {/* Modern Discussion Button */}
      <main className="flex flex-1 overflow-hidden">
        {isNavVisible ? (
          <nav className="w-80 max-h-screen border-r flex-shrink-0 flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <p className="text-2xl font-semibold">List Artikel</p>
              <div className="cursor-pointer" onClick={toggleNavVisibility}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="30px"
                  viewBox="0 -960 960 960"
                  width="30px"
                  fill="#000000"
                >
                  <path d="M526-314 381-459q-5-5-7-10t-2-11q0-6 2-11t7-10l145-145q3-3 6.5-4.5t7.5-1.5q8 0 14 5.5t6 14.5v304q0 9-6 14.5t-14 5.5q-2 0-14-6Z" />
                </svg>
              </div>
            </div>
            <button
              onClick={() => router.push(`/kursus/${idKursus}/diskusi`)}
              className="flex items-center gap-2 p-4 text-primary1 hover:text-primary2 transition-colors"
              title="Diskusi Kursus"
            >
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
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="font-medium">Diskusi Kursus</span>
            </button>
            {/* Progress Kursus */}
            {user_role === "student" && (
              <div className="border-b p-4 bg-neutral5">
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-primary2 h-1.5 rounded-full"
                    style={{ width: `${listArticles.course_progress}%` }}
                  ></div>
                </div>
                <p className="text-xs mt-1">
                  {listArticles.course_progress}% Selesai
                </p>
              </div>
            )}
            {/* List Artikel */}
            <div className="flex-1 overflow-y-auto px-2 py-2">
              {listArticles.sections.map((section) => (
                <div key={section.id} className="mb-4">
                  <div
                    className="cursor-pointer font-semibold flex justify-between items-center gap-2"
                    onClick={() => toggleSection(section.id)}
                  >
                    <span className="text-[15px] font-semibold px-2 py-1 rounded-md w-full">
                      {section.name}
                    </span>
                    <span className="fill-neutral3">
                      {expandedSections.has(section.id) ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="24px"
                          viewBox="0 -960 960 960"
                          width="24px"
                        >
                          <path d="M328-400q-9 0-14.5-6t-5.5-14q0-2 6-14l145-145q5-5 10-7t11-2q6 0 11 2t10 7l145 145q3 3 4.5 6.5t1.5 7.5q0 8-5.5 14t-14.5 6H328Z" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="24px"
                          viewBox="0 -960 960 960"
                          width="24px"
                        >
                          <path d="M459-381 314-526q-3-3-4.5-6.5T308-540q0-8 5.5-14t14.5-6h304q9 0 14.5 6t5.5 14q0 2-6 14L501-381q-5 5-10 7t-11 2q-6 0-11-2t-10-7Z" />
                        </svg>
                      )}
                    </span>
                  </div>
                  {expandedSections.has(section.id) && (
                    <div className="ml-5 mt-2">
                      {section.articles.map((article) => (
                        <div
                          key={article.id}
                          className="flex items-center justify-between py-1"
                        >
                          <Link
                            href={`${
                              article.completed == false ? "#" : `${article.id}`
                            }`}
                            className={`flex items-c hover:underline cursor-pointer gap-1 flex-1 ${
                              article.id == idArtikel
                                ? "text-black font-semibold"
                                : "text-neutral2"
                            }`}
                          >
                            {user_role === "admin" ||
                            user_role === "superadmin" ||
                            user_role === "assistant" ||
                            user_role === "lecture" ? (
                              <div>{renderIcon(!article.completed)}</div>
                            ) : (
                              <div>
                                {article.id == idArtikel &&
                                article.completed == false ? (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    height="16px"
                                    viewBox="0 -960 960 960"
                                    width="16px"
                                    className="w-4 h-4 fill-green-600"
                                  >
                                    <path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q17 0 28.5 11.5T520-840q0 17-11.5 28.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160q133 0 226.5-93.5T800-480q0-17 11.5-28.5T840-520q17 0 28.5 11.5T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127 86T480-80Z" />
                                  </svg>
                                ) : (
                                  renderIcon(article.completed)
                                )}
                              </div>
                            )}
                            <span className="text-[13px] px-2 rounded-md w-full">
                                {article.title}
                            </span>
                          </Link>

                          {/* Add discussion button for each article */}
                          <button
                            onClick={() =>
                              router.push(
                                `/kursus/${idKursus}/diskusi?article=${article.id}`
                              )
                            }
                            className="p-1 text-neutral2 hover:text-primary1 transition-colors"
                            title="Diskusi Artikel"
                          >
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
                              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Button Give Feedback if course 100% */}
              <div className="mt-6">
                {user_role === "student" &&
                listArticles.course_progress >= 100 ? (
                  <Link
                    href={`${"0"}`}
                    className="w-full bg-primary1 text-white hover:bg-primary2 focus:ring-primary5 px-5 py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                  >
                    Final Exam
                  </Link>
                ) : (
                  <span className="w-full bg-neutral6 text-black border hover:bg-white px-5 py-2.5 font-medium rounded-lg cursor-not-allowed">
                    Final Exam
                  </span>
                )}
              </div>
            </div>
          </nav>
        ) : (
          <nav
            className="hidden lg:block mt-4 bg-primary2 fill-white pl-2 pr-4 py-2 rounded-r-full h-max cursor-pointer"
            onClick={toggleNavVisibility}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
            >
              <path d="M320-600q-17 0-28.5-11.5T280-640q0-17 11.5-28.5T320-680h480q17 0 28.5 11.5T840-640q0 17-11.5 28.5T800-600H320Zm0 160q-17 0-28.5-11.5T280-480q0-17 11.5-28.5T320-520h480q17 0 28.5 11.5T840-480q0 17-11.5 28.5T800-440H320Zm0 160q-17 0-28.5-11.5T280-320q0-17 11.5-28.5T320-360h480q17 0 28.5 11.5T840-320q0 17-11.5 28.5T800-280H320ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z" />
            </svg>
          </nav>
        )}
        <article className="w-full py-4 overflow-auto">
          <div className="markdown-preview prose prose-slate max-w-4xl mx-auto px-4 md:px-0">
            <MarkdownReader content={html} />
          </div>
          {/* <MarkdownEditor.Markdown source={detailArticle.content} className="prose prose-slate mx-auto" /> */}
          <div>
            <div className={`lg:w-[83%] p-4 prose-lg prose-slate mx-auto`}>
              {contentMode != "exam" ? (
                <>
                  {/* <MarkdownReader content={markdownToHtml.toString()} /> */}
                </>
              ) : (
                <div className="mb-8">
                  <h1 className="text-2xl font-bold flex items-center mb-4">
                    <span className="text-red-500 mr-2">🚀</span> Aturan Ujian
                    Akhir
                  </h1>
                  {/* Hasil Ujian Terakhir - Langsung Terlihat */}
                  {lastExam && (
                    <div
                      className={`mb-6 p-4 rounded-lg border ${
                        lastExam.result === "Lulus"
                          ? "bg-green-50 border-green-200"
                          : "bg-amber-50 border-amber-200"
                      }`}
                    >
                      <div className="flex items-start">
                        {lastExam.result === "Lulus" ? (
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
                            className="text-green-500 mr-3 mt-0.5"
                          >
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                          </svg>
                        ) : (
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
                            className="text-amber-500 mr-3 mt-0.5"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="15" y1="9" x2="9" y2="15"></line>
                            <line x1="9" y1="9" x2="15" y2="15"></line>
                          </svg>
                        )}
                        <div className="flex-grow">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3
                                className={`font-semibold ${
                                  lastExam.result === "Lulus"
                                    ? "text-green-800"
                                    : "text-amber-800"
                                }`}
                              >
                                {lastExam.result === "Lulus"
                                  ? "Selamat! Anda Lulus Ujian"
                                  : "Ujian Terakhir Tidak Lulus"}
                              </h3>
                              <p className="text-sm mt-1 text-gray-600">
                                {formatDate(lastExam.start_time)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p
                                className={`font-bold text-2xl ${
                                  lastExam.result === "Lulus"
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                {lastExam.score}
                              </p>
                              <p className="text-sm text-gray-500">Nilai</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                            <div>
                              <p className="text-gray-500">Durasi Pengerjaan</p>
                              <p className="font-medium">
                                {calculateDuration(
                                  lastExam.start_time,
                                  lastExam.end_time,
                                  lastExam.date
                                )}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500">Jawaban Benar</p>
                              <p className="font-medium text-green-600">
                                {lastExam.correct_answers} soal
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500">Jawaban Salah</p>
                              <p className="font-medium text-red-600">
                                {lastExam.wrong_answers} soal
                              </p>
                            </div>
                          </div>

                          {isLastExamFailed && waitingStatus && (
                            <div className="mt-3 flex items-center">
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
                                className="text-amber-500 mr-1"
                              >
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                              </svg>
                              <span
                                className={`text-sm ${
                                  waitingStatus.canRetake
                                    ? "text-green-600"
                                    : "text-amber-700"
                                }`}
                              >
                                {waitingStatus.message}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="mb-4 text-gray-800">
                    Ujian Akhir dirancang untuk mengukur pemahaman Anda terhadap
                    seluruh materi yang telah dipelajari dalam kursus ini.
                  </p>

                  <div className="space-y-2 mb-6">
                    <div className="flex">
                      <span className="text-blue-500 mr-2">◆</span>
                      <span className="font-medium">Jumlah Soal</span>
                      <span className="mx-2">:</span>
                      <span>20 soal pilihan ganda.</span>
                    </div>

                    <div className="flex">
                      <span className="text-blue-500 mr-2">◆</span>
                      <span className="font-medium">Durasi Ujian</span>
                      <span className="mx-2">:</span>
                      <span>
                        {historiesExam[0]?.duration_minutes} menit, tanpa jeda.
                      </span>
                    </div>

                    <div className="flex">
                      <span className="text-blue-500 mr-2">◆</span>
                      <span className="font-medium">Minimal Kelulusan</span>
                      <span className="mx-2">:</span>
                      <span>75% jawaban benar.</span>
                    </div>

                    <div className="flex items-start">
                      <span className="text-blue-500 mr-2">◆</span>
                      <span className="font-medium">Kesempatan Ulang</span>
                      <span className="mx-2">:</span>
                      <span>
                        Jika belum memenuhi syarat kelulusan, Anda harus
                        menunggu 60 menit sebelum dapat mengulang ujian.
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-800">
                    Gunakan waktu yang tersedia sebaik mungkin dan pastikan Anda
                    memahami materi sebelum memulai. Selamat mengerjakan!{" "}
                    <span className="text-red-500">🚀</span>
                  </p>
                </div>
              )}

              {historiesExam.length >= 1 && contentMode == "exam" && (
                <>
                  <button
                    onClick={() => setShowAllHistory(!showAllHistory)}
                    className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-4"
                  >
                    {showAllHistory ? (
                      <>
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
                          className="mr-1"
                        >
                          <polyline points="18 15 12 9 6 15"></polyline>
                        </svg>
                        Sembunyikan Riwayat Ujian Lainnya
                      </>
                    ) : (
                      <>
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
                          className="mr-1"
                        >
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                        Lihat Semua Riwayat Ujian ({historiesExam.length})
                      </>
                    )}
                  </button>

                  {/* Riwayat Ujian Lainnya */}
                  {showAllHistory && (
                    <div className="mb-6 border rounded-lg overflow-hidden">
                      <div className="bg-gray-50 p-3 border-b">
                        <h3 className="font-medium">Semua Riwayat Ujian</h3>
                      </div>
                      <div className="divide-y">
                        {historiesExam.map((attempt, index) => (
                          <div key={index} className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-medium">
                                  Ujian #{historiesExam.length - index}
                                  <span
                                    className={`ml-2 text-sm px-2 py-0.5 rounded-full ${
                                      attempt.result === "Lulus"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {attempt.result === "Lulus"
                                      ? "Lulus"
                                      : "Tidak Lulus"}
                                  </span>
                                </p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(attempt.start_time)}
                                </p>
                              </div>
                              <div className="text-right">
                                <p
                                  className={`font-bold text-2xl ${
                                    attempt.result === "Lulus"
                                      ? "text-green-600"
                                      : "text-red-600"
                                  }`}
                                >
                                  {attempt.score}
                                </p>
                                <p className="text-sm text-gray-500">Nilai</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                              <div>
                                <p className="text-gray-500">
                                  Durasi Pengerjaan
                                </p>
                                <p className="font-medium">
                                  {calculateDuration(
                                    attempt.start_time,
                                    attempt.end_time,
                                    lastExam.date
                                  )}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500">Jawaban Benar</p>
                                <p className="font-medium text-green-600">
                                  {attempt.correct_answers} soal
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500">Jawaban Salah</p>
                                <p className="font-medium text-red-600">
                                  {attempt.wrong_answers} soal
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {contentMode == "exam" && (
                <div className="flex justify-end">
                  <Button
                    className={`${
                      listArticles.course_progress === 100 &&
                      isLastExamFailed &&
                      waitingStatus &&
                      !waitingStatus.canRetake
                        ? "!bg-gray-400 cursor-not-allowed"
                        : "!bg-primary hover:bg-blue-700"
                    } text-white px-4 py-2 rounded`}
                    onClick={handleStartExam}
                    disabled={
                      listArticles.course_progress === 100 &&
                      isLastExamFailed &&
                      waitingStatus &&
                      !waitingStatus.canRetake
                    }
                    text={
                      isLastExamFailed ? "Mulai Ulang Ujian" : "Mulai Ujian"
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </article>
      </main>
      <footer className="flex-shrink-0 grid grid-cols-3 px-4 md:px-10 py-4 border-t">
        <div>
          {detailArticle.prev !== null && (
            <Link
              href={detailArticle.prev.id.toString()}
              className="w-max p-2 hover:bg-neutral5 text-neutral2 hover:text-black flex gap-2 rounded-sm"
            >
              <div>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24px"
                  viewBox="0 -960 960 960"
                  width="24px"
                  fill="#000000"
                >
                  <path d="M526-314 381-459q-5-5-7-10t-2-11q0-6 2-11t7-10l145-145q3-3 6.5-4.5t7.5-1.5q8 0 14 5.5t6 14.5v304q0 9-6 14.5t-14 5.5q-2 0-14-6Z" />
                </svg>
              </div>
              <p className="hidden lg:block">{detailArticle.prev.name}</p>
            </Link>
          )}
        </div>
        <div className="text-center">
          <p className="p-2 text-black truncate">{detailArticle.title}</p>
        </div>
        <div className="flex justify-end">
          {detailArticle.next !== null && (
            <Link
              href={detailArticle.next.id.toString()}
              className="w-max justify-end p-2 hover:bg-neutral5 text-neutral2 hover:text-black flex gap-2 rounded-sm"
            >
              <p className="hidden lg:block">{detailArticle.next.name}</p>
              <div>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24px"
                  viewBox="0 -960 960 960"
                  width="24px"
                  fill="#000000"
                >
                  <path d="M420-308q-8 0-14-5.5t-6-14.5v-304q0-9 6-14.5t14-5.5q2 0 14 6l145 145q5 5 7 10t2 11q0 6-2 11t-7 10L434-314q-3 3-6.5 4.5T420-308Z" />
                </svg>
              </div>
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
};

export default ArticlesPage;
