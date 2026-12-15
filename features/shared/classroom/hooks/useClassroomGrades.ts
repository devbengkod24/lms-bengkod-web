"use client";

import { useEffect, useMemo, useState } from "react";
import { ClassroomData } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import {
  AssistantStudentGrade,
  ClassroomWeights,
  getAssistantClassroomGrades,
  getClassroomWeights,
} from "../services/classroomDetailService";
import { calculateFinalScore } from "@/app/lib/weightsCalculator";

export function useClassroomGrades(kelasItem: ClassroomData) {
  const students = kelasItem?.students ?? [];
  const [weights, setWeights] = useState<ClassroomWeights | null>(null);
  const [grades, setGrades] = useState<AssistantStudentGrade[] | null>(null);
  const classroomIdNum = kelasItem?.classroom?.id;
  // Map studentId -> grade untuk lookup cepat.
  // Bobot ambil dari endpoint /weights, nilai per-siswa ambil dari endpoint /grades.
  // Field student.* (V1 detail) hanya fallback kalau endpoint grades tidak tersedia.
  const gradesByStudentId = useMemo(() => {
    const map = new Map<number, AssistantStudentGrade>();
    if (!grades) return map;
    for (const g of grades) {
      if (g?.student_id != null) map.set(g.student_id, g);
    }
    return map;
  }, [grades]);

  useEffect(() => {
    const fetchWeights = async () => {
      if (!classroomIdNum) return;
      try {
        const res = await getClassroomWeights(classroomIdNum);
        if (res?.data) {
          setWeights(res.data);
        }
      } catch (error) {
      }
    };
    fetchWeights();
  }, [classroomIdNum]);

  useEffect(() => {
    const fetchGrades = async () => {
      if (!classroomIdNum) return;
      try {
        const res = await getAssistantClassroomGrades(classroomIdNum);
        // BE shape: { data: { classroom_id, students: [...], weights, meta } }
        const students = res?.data?.students;
        if (Array.isArray(students)) {
          setGrades(students);
        } else {
          setGrades([]);
        }
      } catch (error) {
        setGrades([]);
      }
    };
    fetchGrades();
  }, [classroomIdNum]);

  // Ambil course_score & task_score dengan urutan prioritas:
  //   1) V3 grades endpoint (jika tersedia)
  //   2) V1 student.* dari detail endpoint (fallback)
  const getStudentScores = (
    student: Student
  ): { course: number | null | undefined; task: number | null | undefined } => {
    const g = gradesByStudentId.get(student.id);
    if (g?.summary) {
      return {
        course: g.summary.course_score ?? student.course_score ?? null,
        task: g.summary.assignment_score ?? student.task_score ?? null,
      };
    }
    return { course: student.course_score, task: student.task_score };
  };

  const getFinalScore = (student: Student): number | null => {
    const { course, task } = getStudentScores(student);
    const local = calculateFinalScore(course, task, weights);
    if (local !== null) return local;
    // Prioritaskan final_score dari endpoint V3 grades (paling akurat)
    const g = gradesByStudentId.get(student.id);
    if (g?.summary && typeof g.summary.final_score === "number") {
      return g.summary.final_score;
    }
    if (typeof student.calculated_score === "number") return student.calculated_score;
    return null;
  };

  return { students, getStudentScores, getFinalScore, setWeights, classroomIdNum };
}
