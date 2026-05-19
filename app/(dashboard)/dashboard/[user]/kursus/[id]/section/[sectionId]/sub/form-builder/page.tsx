"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import ArticleFormBuilder from "@/app/component/kursus/form-builder/ArticleFormBuilder";
import QuizFormBuilder from "@/app/component/kursus/form-builder/QuizFormBuilder";
import TugasFormBuilder from "@/app/component/kursus/form-builder/TugasFormBuilder";
import { toast } from "react-toastify";

type CategoryType = "article" | "tugas" | "quiz";

const CategoryBadge = ({ type }: { type: CategoryType }) => {
  const config: Record<
    CategoryType,
    { label: string; bg: string; text: string }
  > = {
    article: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    tugas: { label: "TUGAS", bg: "bg-green-100", text: "text-green-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
};

export default function SubSectionFormBuilderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = (searchParams.get("category") as CategoryType) || "article";
  const itemId = searchParams.get("itemId") || "";
  const itemName = searchParams.get("name") || "Untitled";
  const subSectionId = searchParams.get("subSectionId") || "";

  const getBackUrl = () => {
    const category = searchParams.get("category") || "article";
    const courseId = searchParams.get("courseId") || "";
    const userRole = searchParams.get("userRole") || "admin";
    return `/dashboard/${userRole}/kursus/${courseId}/section`;
  };

  const handleCancel = () => router.push(getBackUrl());

  const handleArticleSave = async (data: { title: string; blocks: any[] }) => {
    localStorage.setItem(`saved_article_${itemId}`, JSON.stringify({ title: data.title, blocks: data.blocks }));
    localStorage.setItem(`saved_title_${itemId}`, data.title);
    console.log("Saving article:", data, { subSectionId, itemId });
    toast.success("Berhasil menyimpan artikel");
    router.push(getBackUrl());
  };

  const handleQuizSave = async (data: { title: string; questions: any[] }) => {
    localStorage.setItem(`saved_quiz_${itemId}`, JSON.stringify({ title: data.title, questions: data.questions }));
    localStorage.setItem(`saved_title_${itemId}`, data.title);
    console.log("Saving quiz:", data, { subSectionId, itemId });
    toast.success("Berhasil menyimpan quiz");
    router.push(getBackUrl());
  };

  const handleTugasSave = async (data: { title: string; soal: string; deskripsi: string; blocks: any[]; config: any }) => {
    localStorage.setItem(`saved_tugas_${itemId}`, JSON.stringify({ title: data.title, soal: data.soal, deskripsi: data.deskripsi, blocks: data.blocks, config: data.config }));
    localStorage.setItem(`saved_title_${itemId}`, data.title);
    console.log("Saving tugas:", data, { subSectionId, itemId });
    toast.success("Berhasil menyimpan tugas");
    router.push(getBackUrl());
  };

  const handlePreview = () => {
    const previewData = {
      category,
      itemName,
      itemId,
      subSectionId,
      timestamp: Date.now()
    };
    localStorage.setItem(`preview_${itemId}`, JSON.stringify(previewData));
    router.push(`/dashboard/${searchParams.get("userRole") || "admin"}/kursus/${searchParams.get("courseId") || ""}/section/${searchParams.get("sectionId") || ""}/sub/preview?itemId=${itemId}&category=${category}`);
  };

  const handleSaveClick = () => {
    // Trigger save based on category
    if (category === "article") {
      // Get blocks from ArticleFormBuilder and save
      const blocksData = localStorage.getItem(`article_builder_${searchParams.get("courseId")}`);
      if (blocksData) {
        handleArticleSave({ title: itemName, blocks: JSON.parse(blocksData) });
      }
    } else if (category === "quiz") {
      const quizData = localStorage.getItem(`quiz_builder_${searchParams.get("courseId")}`);
      if (quizData) {
        handleQuizSave({ title: itemName, questions: JSON.parse(quizData) });
      }
    } else if (category === "tugas") {
      const tugasData = localStorage.getItem(`tugas_builder_${searchParams.get("courseId")}`);
      if (tugasData) {
        const parsed = JSON.parse(tugasData);
        handleTugasSave({ title: itemName, soal: parsed.soal || "", deskripsi: parsed.deskripsi || "", blocks: parsed.blocks || [], config: parsed.config || {} });
      }
    }
  };

  return (
    <>
      {/* Header with Title, Badge, and Action Buttons in ONE row */}
      <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-primary1">{itemName}</h1>
            <CategoryBadge type={category} />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Preview
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-[8px] text-xs font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveClick}
              className="flex items-center gap-2 px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-xs font-semibold transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              Simpan
            </button>
          </div>
        </div>
      </div>

      {/* Form Builder - full width */}
      <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 pb-4 pt-4">
        {category === "article" && (
          <ArticleFormBuilder
            initialTitle={itemName}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            category="article"
            onSave={handleArticleSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
          />
        )}
        {category === "quiz" && (
          <QuizFormBuilder
            initialTitle={itemName}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            category="quiz"
            onSave={handleQuizSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
          />
        )}
        {category === "tugas" && (
          <TugasFormBuilder
            initialTitle={itemName}
            courseId={searchParams.get("courseId") || ""}
            itemId={itemId}
            category="tugas"
            onSave={handleTugasSave}
            onCancel={handleCancel}
            showHeaderButtons={false}
          />
        )}
      </div>
    </>
  );
}