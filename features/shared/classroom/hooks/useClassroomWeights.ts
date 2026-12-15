"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  ClassroomWeights,
  ClassroomWeightsPayload,
  getClassroomWeights,
  updateClassroomWeights,
} from "../services/classroomDetailService";
import { sumWeights } from "@/app/lib/weightsCalculator";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

export interface WeightsConfigProps {
  classroomId: number | string;
  onWeightsUpdated?: (weights: ClassroomWeights) => void;
}

const DEFAULT_WEIGHTS: ClassroomWeightsPayload = {
  course_percent: 50,
  assignment_percent: 50,
  task_percent: 40,
  uts_percent: 30,
  uas_percent: 30,
  regular_quiz_pct: 60,
  final_quiz_pct: 40,
};

export function useClassroomWeights({
  classroomId,
  onWeightsUpdated,
}: WeightsConfigProps) {
  const [weights, setWeights] = useState<ClassroomWeights | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ClassroomWeightsPayload>(DEFAULT_WEIGHTS);

  useEffect(() => {
    const fetchWeights = async () => {
      try {
        const res = await getClassroomWeights(classroomId);
        if (res?.data) {
          setWeights(res.data);
          setForm({
            course_percent: res.data.course_percent,
            assignment_percent: res.data.assignment_percent,
            task_percent: res.data.task_percent,
            uts_percent: res.data.uts_percent,
            uas_percent: res.data.uas_percent,
            regular_quiz_pct: res.data.regular_quiz_pct,
            final_quiz_pct: res.data.final_quiz_pct,
          });
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    if (classroomId) {
      fetchWeights();
    }
  }, [classroomId]);

  const openModal = () => {
    if (weights) {
      setForm({
        course_percent: weights.course_percent,
        assignment_percent: weights.assignment_percent,
        task_percent: weights.task_percent,
        uts_percent: weights.uts_percent,
        uas_percent: weights.uas_percent,
        regular_quiz_pct: weights.regular_quiz_pct,
        final_quiz_pct: weights.final_quiz_pct,
      });
    } else {
      setForm(DEFAULT_WEIGHTS);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setIsModalOpen(false);
  };

  const handleChange = (
    field: keyof ClassroomWeightsPayload,
    value: string
  ) => {
    const num = value === "" ? 0 : Number(value);
    if (Number.isNaN(num)) return;
    setForm((prev) => ({ ...prev, [field]: num }));
  };

  const courseAssignmentSum = sumWeights(form, [
    "course_percent",
    "assignment_percent",
  ]);
  const taskUasSum = sumWeights(form, ["task_percent", "uts_percent", "uas_percent"]);
  const quizSum = sumWeights(form, ["regular_quiz_pct", "final_quiz_pct"]);

  const courseAssignmentValid = courseAssignmentSum === 100;
  const taskUasValid = taskUasSum === 100;
  const quizValid = quizSum === 100;

  const allValid = courseAssignmentValid && taskUasValid && quizValid;

  const handleSave = async () => {
    if (!allValid) {
      toast.error(
        "Setiap grup bobot (Kursus+Assignment, Tugas+UTS+UAS, Quiz) harus total 100%."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await updateClassroomWeights(classroomId, form);
      if (res?.data) {
        setWeights(res.data);
        onWeightsUpdated?.(res.data);
        toast.success(getApiSuccessMessage(res, "Berhasil memperbarui bobot nilai"));
        setIsModalOpen(false);
      }
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal memperbarui bobot nilai. Silakan coba lagi."));
    } finally {
      setSaving(false);
    }
  };

  return {
    weights, loading, isModalOpen, saving, form, openModal, closeModal, handleChange, courseAssignmentSum,
    taskUasSum, quizSum, courseAssignmentValid, taskUasValid, quizValid, allValid, handleSave,
  };
}
