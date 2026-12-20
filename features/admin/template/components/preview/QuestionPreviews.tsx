import React from "react";

export function SingleChoicePreview({
  label,
  options,
  hint,
}: {
  label: string;
  options: string[];
  hint?: string;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-neutral1">
        {label || "Pertanyaan Pilihan Tunggal"}
      </p>
      {hint && <p className="text-xs text-neutral3">{hint}</p>}
      <div className="space-y-3">
        {options.map((opt, i) => (
          <label
            key={i}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function MultipleChoicePreview({
  label,
  options,
  hint,
}: {
  label: string;
  options: string[];
  hint?: string;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-neutral1">
        {label || "Pertanyaan Pilihan Ganda"}
      </p>
      {hint && <p className="text-xs text-neutral3">{hint}</p>}
      <div className="space-y-3">
        {options.map((opt, i) => (
          <label
            key={i}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-5 h-5 rounded border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function ShortTextPreview({
  label,
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">
        {label || "Pertanyaan Jawaban Singkat"}
      </p>
      <input
        type="text"
        placeholder={placeholder || "Jawaban singkat..."}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}

export function LongTextPreview({
  label,
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">
        {label || "Pertanyaan Jawaban Panjang"}
      </p>
      <textarea
        placeholder={placeholder || "Jawaban panjang..."}
        rows={4}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors resize-none"
        disabled
      />
    </div>
  );
}

export function NumberPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">
        {label || "Pertanyaan Angka"}
      </p>
      <input
        type="number"
        placeholder="0"
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}
