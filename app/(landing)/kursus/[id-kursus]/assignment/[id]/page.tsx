"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail } from "@/app/api/kursus";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function AssignmentPage() {
  const { courseId, sections, setCurrentArticle } = useKursusContext();
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const assignmentId = Number(pathParts[4]);

  const [assignmentData, setAssignmentData] = useState<any>(null);

  useEffect(() => {
    const fetchAssignmentDetail = async () => {
      try {
        // Build navigation from sections
const allItems: { id: number; name: string; type: string }[] = [];
const sortedSections = [...sections].sort((a: any, b: any) => a.sort_order - b.sort_order);
sortedSections.forEach((section: any) => {
  const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
  if (isSectionLevel) {
    allItems.push({ id: section.id, name: section.title || section.name, type: section.type?.toUpperCase() || "ASSIGNMENT" });
    return;
  }
  const sortedSubs = [...(section.sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
  sortedSubs.forEach((sub: any) => {
    allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
    const sortedSubSubs = [...(sub.sub_sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
    sortedSubSubs.forEach((subSub: any) => {
      allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
    });
  });
});

const currentIndex = allItems.findIndex(
  (a) => a.id === assignmentId && a.type === "ASSIGNMENT"
);
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", assignmentId);
        const data = response.data || response;
        setAssignmentData(data);
        setCurrentArticle({
          id: data.id,
          title: data.title,
          type: "ASSIGNMENT",
          prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null
        });
      } catch (error) {
        console.error("Error fetching assignment:", error);
      }
    };
    fetchAssignmentDetail();
  }, [idKursus, assignmentId, sections]);

  if (!assignmentData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="h-32 bg-neutral4 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-neutral1 pt-4 pl-4">{assignmentData.title}</h2>

        {(!assignmentData.builder_fields || assignmentData.builder_fields.length === 0) ? (
          <p className="text-neutral3 italic">Belum ada instruksi tugas</p>
        ) : (
          assignmentData.builder_fields.map((block: any, index: number) => (
            <div key={block.id || index} className="border border-neutral4 rounded-lg p-4 bg-white">
              {block.type === "longtext" && (
                <div className="prose prose-sm">
                  <p className="text-base text-neutral1">{block.content || "Tidak ada instruksi"}</p>
                </div>
              )}
              {block.type === "file" && (
                <div className="border-2 border-dashed border-neutral4 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
                  <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <p className="text-sm font-medium text-neutral1 mb-1">Drag & drop file di sini</p>
                  <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
                </div>
              )}
              {block.type === "richtext" && (
                <div className="prose prose-sm" dangerouslySetInnerHTML={{ __html: block.content || "" }} />
              )}
              {block.type === "image" && (
                <img src={block.content} alt="" className="max-w-full rounded-lg" style={{ maxWidth: "720px", margin: "0 auto" }} />
              )}
              {block.type === "video" && block.content && (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div style={{ width: "100%", maxWidth: "720px" }}>
                    {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                      <iframe
                        src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                        style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }}
                        allowFullScreen
                      />
                    ) : (
                      <video src={block.content} controls className="w-full rounded-lg" />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}