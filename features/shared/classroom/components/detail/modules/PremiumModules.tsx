"use client";

import { SubmissionProgress } from "../SubmissionProgress";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { RiArrowDownSLine, RiArrowRightLine } from "@remixicon/react";
import { useClassroomModules } from "../../../hooks/useClassroomModules";
import type { DetailProps, ModuleType } from "../../../types/classroomDetail";
import { MODULE_TEXT, moduleDetails } from "../../../utils/classroomModules";
import { DetailTable, iconButton, row, Search, toolbar } from "../DetailControls";

const types = ["QUIZ", "ASSIGNMENT"] as const;

export function PremiumModules({ model }: DetailProps) {
  const initial = useSearchParams().get("penilaian");
  const [type, setType] = useState<ModuleType>(initial === "ASSIGNMENT" ? "ASSIGNMENT" : "QUIZ");
  if (model.role_user !== "assistant") return null;
  return (
    <div id="penilaian">
      <ModuleCourses key={type} type={type} select={setType} classroomId={model.classroomId} role={model.role_user} />
    </div>
  );
}

interface CourseProps {
  type: ModuleType;
  select: (type: ModuleType) => void;
  classroomId: string;
  role: string;
}

function ModuleCourses({ type, select, classroomId, role }: CourseProps) {
  const { courses, expandedCourses, searchCourse, setSearchCourse, toggleCourse, filteredCourses } =
    useClassroomModules(classroomId, type);
  const { label } = MODULE_TEXT[type];
  return (
    <>
      <div className={toolbar}>
        <div className="flex flex-wrap gap-1.5">
          {types.map(value => (
            <button key={value} type="button" aria-pressed={value === type} onClick={() => select(value)}
              className={`rounded-full border px-3 py-1.5 text-[13px] ${value === type
                ? "border-navy100 bg-navy50 font-bold text-navy800" : "border-line bg-slate-50 text-muted-foreground hover:border-navy700"}`}>
              {MODULE_TEXT[value].label} Modul
            </button>
          ))}
        </div>
        <Search label="Cari kursus..." value={searchCourse} change={setSearchCourse} />
      </div>
      {!filteredCourses.length && (
        <p role="status" className="p-6 text-center !text-sm text-muted-foreground">
          {courses === null ? "Memuat kursus…" : courses.length ? "Kursus tidak ditemukan." : `Belum ada ${label.toLowerCase()} modul.`}
        </p>
      )}
      {filteredCourses.map(course => {
        const expanded = expandedCourses.has(course.course_id);
        return (
          <section key={course.course_id} className="mx-4 mb-4 overflow-hidden rounded-xl border border-line bg-white sm:mx-5 sm:last:mb-5">
            <h3>
              <button type="button" aria-expanded={expanded} onClick={() => toggleCourse(course.course_id)}
                className={`flex w-full items-center gap-3 px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 sm:px-5 ${
                  expanded ? "bg-navy50" : "hover:bg-navy50/50"
                }`}>
                <span className="min-w-0 flex-1 break-words text-[15px] font-semibold leading-5 text-navy900">{course.course_name}</span>
                <span className="shrink-0 rounded-full bg-navy100 px-2.5 py-1 text-xs font-medium text-navy800">
                  {course.items.length} {label}
                </span>
                <RiArrowDownSLine size={18} aria-hidden
                  className={`shrink-0 text-navy800 motion-safe:transition-transform motion-safe:duration-200 ${expanded ? "rotate-180" : ""}`} />
              </button>
            </h3>
            {expanded && (!course.items.length ? (
              <p className="px-5 py-4 !text-sm text-muted-foreground">Belum ada {label.toLowerCase()} di kursus ini.</p>
            ) : (
              <DetailTable headings={["No", `Judul ${label}`, "Terkumpul", "Metode Penilaian", "Aksi"]}>
                {course.items.map((item, index) => {
                  const { submitted, total_students, isManual, href } = moduleDetails(item, classroomId, role, type);
                  return (
                    <tr key={`${item.type}-${item.id}`} className={row}>
                      <td className="!pl-5 text-muted-foreground">{index + 1}</td>
                      <td className="font-semibold text-ink [overflow-wrap:anywhere]">{item.title}</td>
                      <td data-label="Terkumpul" className="col-span-full">
                        <SubmissionProgress submitted={submitted} total={total_students} />
                      </td>
                      <td data-label="Metode Penilaian" className="col-span-full">
                        <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${isManual
                          ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                          {isManual ? "Manual" : "Auto"}
                        </span>
                      </td>
                      <td className="text-right sm:!pr-5">
                        <button type="button" title="Buka penilaian" aria-label={`Buka penilaian ${item.title}`}
                          className={iconButton} onClick={() => { window.location.href = href; }}>
                          <RiArrowRightLine size={18} aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </DetailTable>
            ))}
          </section>
        );
      })}
    </>
  );
}
