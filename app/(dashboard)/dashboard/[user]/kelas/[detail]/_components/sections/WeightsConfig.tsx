"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  ClassroomWeights,
  ClassroomWeightsPayload,
  getClassroomWeights,
  updateClassroomWeights,
} from "@/app/api/weights";
import { sumWeights } from "@/app/lib/weightsCalculator";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

interface WeightsConfigProps {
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

export default function WeightsConfig({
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

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-[12px] p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1E3A8A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <h4 className="text-sm font-semibold text-[#1E3A8A]">
                Konfigurasi Bobot Nilai
              </h4>
            </div>
            {loading ? (
              <p className="text-xs text-gray-500">Memuat bobot...</p>
            ) : weights ? (
              <p className="text-xs text-gray-500">
                Kursus: <b>{weights.course_percent}%</b> · Tugas:{" "}
                <b>{weights.assignment_percent}%</b> · Quiz Reguler:{" "}
                <b>{weights.regular_quiz_pct}%</b> · Quiz Final:{" "}
                <b>{weights.final_quiz_pct}%</b>
              </p>
            ) : (
              <p className="text-xs text-gray-500">
                Belum ada bobot yang dikonfigurasi.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={openModal}
            className="flex items-center gap-1.5 bg-[#1E3A8A] hover:bg-[#152A66] text-white text-xs font-medium px-3 py-1.5 rounded-md transition-all duration-300 hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            Atur Bobot
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center px-4 py-6"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-[14px] shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto z-[80]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-bold text-[#1E3A8A]">
                  Atur Bobot Nilai
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Setiap grup harus total 100%.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                aria-label="Tutup"
                disabled={saving}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            </div>

            <div className="px-6 py-4 space-y-3">
              <WeightGroup
                title="Kelompok 1: Bobot Penilaian Akhir (Final Grade)"
                description="Perbandingan bobot antara Nilai Kursus LMS (Materi/Quiz) dan Nilai Akumulasi Kelas (Assignment)"
                fields={[
                  { key: "course_percent", label: "Course LMS %" },
                  { key: "assignment_percent", label: "Assignment / Kelas %" },
                ]}
                form={form}
                onChange={handleChange}
                sum={courseAssignmentSum}
                valid={courseAssignmentValid}
              />

              <WeightGroup
                title="Kelompok 2: Rincian Komponen Tugas Kelas (Assignment)"
                description="Perbandingan bobot internal antara Tugas Harian, UTS, dan UAS"
                fields={[
                  { key: "task_percent", label: "Tugas %" },
                  { key: "uts_percent", label: "UTS %" },
                  { key: "uas_percent", label: "UAS %" },
                ]}
                form={form}
                onChange={handleChange}
                sum={taskUasSum}
                valid={taskUasValid}
              />

              <WeightGroup
                title="Kelompok 3: Quiz"
                description="Pembobotan quiz reguler dan quiz final"
                fields={[
                  { key: "regular_quiz_pct", label: "Quiz Reguler %" },
                  { key: "final_quiz_pct", label: "Quiz Final %" },
                ]}
                form={form}
                onChange={handleChange}
                sum={quizSum}
                valid={quizValid}
              />
            </div>

            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !allValid}
                className="px-4 py-2 text-sm font-medium rounded-md bg-[#1E3A8A] text-white hover:bg-[#152A66] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export interface WeightGroupProps {
  title: string;
  description: string;
  fields: { key: keyof ClassroomWeightsPayload; label: string }[];
  form: ClassroomWeightsPayload;
  onChange: (field: keyof ClassroomWeightsPayload, value: string) => void;
  sum: number;
  valid: boolean;
}

export function WeightGroup({
  title,
  description,
  fields,
  form,
  onChange,
  sum,
  valid,
}: WeightGroupProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-sm font-semibold text-[#1E3A8A]">{title}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            valid
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {sum}%
        </span>
      </div>
      <div
        className={`grid gap-2 ${
          fields.length === 3 ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={form[field.key] ?? 0}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}