"use client";

import type { ClassroomWeightsPayload } from "../../../services/classroomDetailService";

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
