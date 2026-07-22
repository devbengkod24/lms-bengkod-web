"use client";
import {
  getCourseSections,
  getSubSubSectionDetail,
} from "@/app/api/kursus";
import { getDetailExam, getHistoriesExam } from "@/app/api/student/course";
import { marked } from "marked";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import dynamic from "next/dynamic";
import ArticleLayout from "@/app/component/kursus/ArticleLayout";
import { startExam } from "@/app/api/student/exam";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import { useMemo } from "react";
const copyIcon = `
<svg xmlns="http://www.w3.org/2000/svg" 
  width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"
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
  if (!md) return "";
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
    id: 1,
    title: "",
    course_progress: 0,
    sections: []
  });
  const [detailArticle, setDetailArticle] = useState({
    id: 0,
    section_id: 0,
    title: "",
    content: "",
    sort_order: 0,
    next: null,
    prev: null,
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
    try {
      console.log("Fetching course data for course:", idKursus, "article:", idArtikel);

      // Fetch 3-level course structure
      const responseSections = await getCourseSections(idKursus);
      console.log("Sections response:", responseSections);

      const sectionsData = responseSections.data?.sections || responseSections.sections || [];

      // Transform to match existing structure for sidebar
      setListArticles({
        id: idKursus,
        title: responseSections.data?.course?.title || responseSections.course?.title || "Course",
        course_progress: responseSections.data?.course_progress || 0,
        sections: sectionsData.map((section: any) => ({
          id: section.id,
          name: section.title,
          sort_order: section.sort_order,
          sub_sections: (section.sub_sections || []).map((sub: any) => ({
            id: sub.id,
            title: sub.title,
            sort_order: sub.sort_order,
            completed: sub.completed || false,
            sub_sub_sections: (sub.sub_sub_sections || []).map((subSub: any) => ({
              id: subSub.id,
              title: subSub.title,
              sort_order: subSub.sort_order,
              completed: subSub.completed || false,
            })),
          })),
        })),
      });

      // Fetch content detail if idArtikel is provided
      if (idArtikel != 0) {
        setContentMode("article");
        const responseDetail = await getSubSubSectionDetail(idKursus, idArtikel);
        const detailData = responseDetail.data || responseDetail;

        // Build prev/next navigation from all items
        const allItems: { id: number; name: string; type: string }[] = [];
        sectionsData.forEach((section: any) => {
          (section.sub_sections || []).forEach((sub: any) => {
            allItems.push({ id: sub.id, name: sub.title, type: sub.type });
            (sub.sub_sub_sections || []).forEach((subSub: any) => {
              allItems.push({ id: subSub.id, name: subSub.title, type: subSub.type });
            });
          });
        });

        const currentIndex = allItems.findIndex((a) => a.id === idArtikel);
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        // Extract content from builder_fields (for article type, content is in richtext field)
        let content = "";
        if (detailData.builder_fields) {
          const richtextField = detailData.builder_fields.find(
            (f: any) => f.type === "richtext"
          );
          content = richtextField?.content || "";
        }

        setDetailArticle({
          id: detailData.id,
          section_id: detailData.section_id,
          title: detailData.title,
          content: content,
          sort_order: detailData.sort_order,
          prev: prevItem ? { id: prevItem.id, name: prevItem.name } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name } : null,
        });
      } else {
        setContentMode("exam");
        const responseDetailExam = await getDetailExam(idKursus);
        setDetailExam(responseDetailExam.data);
        const responseHistoriesExam = await getHistoriesExam(idKursus);
        setHistoriesExam(responseHistoriesExam.data);
      }
    } catch (error) {
      console.error("Error fetching course data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [idKursus, idArtikel]);

const html = useMemo(() => {
    if (!detailArticle.content) return "";
    // Strip h1 heading pertama dari konten markdown karena title sudah ada di header
    const contentWithoutTitle = detailArticle.content.replace(/^#\s+[^\n]*\n?/, "");
    return marked.parse(parseYoutube(contentWithoutTitle), {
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
    <ArticleLayout
      sections={listArticles.sections.map((section) => ({
        id: section.id,
        name: section.name,
        sort_order: section.sort_order,
        sub_sections: (section.sub_sections || []).map((sub) => ({
          id: sub.id,
          title: sub.title,
          sort_order: sub.sort_order,
          completed: sub.completed,
          sub_sub_sections: sub.sub_sub_sections || [],
        })),
      }))}
      courseProgress={listArticles.course_progress}
      courseTitle={listArticles.title}
      courseId={String(idKursus)}
      currentArticle={{
        id: detailArticle.id,
        title: detailArticle.title,
        prev: detailArticle.prev,
        next: detailArticle.next,
      }}
    >
      <div className="max-w-4xl px-6 py-6">
        <div className="markdown-preview prose prose-slate">
          <MarkdownReader content={html} />
        </div>
        {contentMode === "exam" && (
          <div className="mt-8">
            {/* exam content */}
          </div>
        )}
      </div>
    </ArticleLayout>
  );
};

export default ArticlesPage;

