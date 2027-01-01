"use client";
import React, { useState, useEffect } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { templateListUrl } from "../../utils/templateAccess";
import { getDetailTemplate } from "@/app/api/admin/template-builder";
import { renderField, type ApiField } from "./renderField";

const catMap: Record<string, string> = {
  QUIZ: "quiz",
  ASSIGNMENT: "tugas",
  ARTICLE: "artikel",
  SECTION: "artikel", // ← tambah ini untuk data seeder lama
};

interface TemplateDetail {
  id: number;
  title: string;
  type: string;
  description: string;
  builder_fields: ApiField[];
}

export function TemplatePreviewView() {
  const params = useParams();
  const router = useRouter();
  const listUrl = templateListUrl(usePathname());
  const id = (params.id as string) || "";

  const [template, setTemplate] = useState<TemplateDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const res = await getDetailTemplate(Number(id));
        setTemplate(res.data);
      } catch {
        setTemplate(null);
      } finally {
        setLoading(false);
      }
    };
    if (id) loadTemplate();
  }, [id]);

  const category = template ? catMap[template.type] || "quiz" : "quiz";

  const categoryColors: Record<string, string> = {
    quiz: "bg-purple-100 text-purple-700",
    tugas: "bg-orange-100 text-orange-700",
    artikel: "bg-blue-100 text-blue-700",
  };

  const categoryLabels: Record<string, string> = {
    quiz: "Quiz",
    tugas: "Tugas",
    artikel: "Artikel",
  };

  if (loading) {
    return (
      <div className="px-4 py-5">
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gray-100 rounded-lg animate-pulse" />
            <div className="w-32 h-6 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="w-full h-6 bg-gray-100 rounded mb-2 animate-pulse" />
          <div className="w-2/3 h-4 bg-gray-100 rounded mb-3 animate-pulse" />
          <div className="w-20 h-5 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-100 rounded-lg p-4">
              <div className="w-16 h-3 bg-gray-100 rounded mb-4" />
              <div className="w-full h-10 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="px-4 py-5 text-center">
        <svg
          className="w-12 h-12 mx-auto text-neutral3 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p className="text-neutral1 font-medium mb-4">
          Template tidak ditemukan
        </p>
        <button
          onClick={() => router.push(listUrl)}
          className="px-4 py-2 bg-primary1 text-white rounded-lg hover:bg-primary2 transition-colors text-sm font-medium"
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 py-5">
      <div className="flex flex-col gap-1 mb-6">
        <h2 className="text-xl font-semibold text-neutral1">
          {template.title}
        </h2>
        <p className="text-sm text-neutral3">{template.description}</p>
        <span
          className={`inline-block text-xs font-medium px-3 py-1 rounded-[6px] w-fit mt-1 ${categoryColors[category] || "bg-gray-100 text-gray-700"}`}
        >
          {categoryLabels[category] || category}
        </span>
      </div>

      <div>
        {category === "artikel" ? (
          <div className="space-y-6">
            {(template.builder_fields || []).map((field, index) => (
              <div key={field.id}>{renderField(field, index)}</div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {(template.builder_fields || []).map((field, index) => (
              <div key={field.id} className="flex items-start gap-3">
                <span className="text-sm font-medium text-neutral2 mt-0.5 flex-shrink-0">
                  {index + 1}.
                </span>
                <div className="flex-1">{renderField(field, index)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
