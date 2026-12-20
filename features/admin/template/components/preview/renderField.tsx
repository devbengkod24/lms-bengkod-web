import React from "react";
import { FileUploadPreview, ImagePreview, RichTextPreview, VideoEmbedPreview } from "./MediaPreviews";
import {
  LongTextPreview, MultipleChoicePreview, NumberPreview, ShortTextPreview, SingleChoicePreview,
} from "./QuestionPreviews";

const typeMap: Record<string, string> = {
  single: "single_choice",
  multiple: "multiple_choice",
  longtext: "long_text",
  shorttext: "short_text",
  richtext: "rich_text",
  file: "file_upload",
  number: "number",
  video: "video_embed",
  image: "image",
};

export interface ApiField {
  id: number;
  type: string;
  content: string | null;
  points: number;
  sort_order: number;
  is_required: boolean;
  options: {
    id: number;
    label: string;
    is_correct: boolean;
    sort_order: number;
  }[];
}

export function renderField(field: ApiField, index: number) {
  const compType = typeMap[field.type] || field.type;
  const label = field.content || "";

  switch (compType) {
    case "single_choice":
      return (
        <SingleChoicePreview
          key={field.id}
          label={label || "Pertanyaan Pilihan Tunggal"}
          options={field.options.map((o) => o.label)}
        />
      );
    case "multiple_choice":
      return (
        <MultipleChoicePreview
          key={field.id}
          label={label || "Pertanyaan Pilihan Ganda"}
          options={field.options.map((o) => o.label)}
        />
      );
    case "short_text":
      return (
        <ShortTextPreview
          key={field.id}
          label={label || "Pertanyaan Jawaban Singkat"}
        />
      );
    case "long_text":
      return (
        <LongTextPreview
          key={field.id}
          label={label || "Pertanyaan Jawaban Panjang"}
        />
      );
    case "number":
      return (
        <NumberPreview key={field.id} label={label || "Pertanyaan Angka"} />
      );
    case "file_upload":
      return (
        <FileUploadPreview key={field.id} label={label || "Upload File"} />
      );
    case "image":
      return <ImagePreview key={field.id} label={label || "Gambar"} />;
    case "rich_text":
      return <RichTextPreview key={field.id} label={label || "Teks Artikel"} />;
    case "video_embed":
      return <VideoEmbedPreview key={field.id} label={label || "Video"} />;
    default:
      return (
        <div key={field.id} className="border border-gray-100 rounded-lg p-4">
          <p className="text-sm text-neutral3">Unknown: {compType}</p>
        </div>
      );
  }
}
