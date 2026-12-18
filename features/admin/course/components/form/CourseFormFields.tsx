import MarkdownEditor from "@uiw/react-markdown-editor";
import Input from "@/features/shared/components/Input";
import type { useLectureSearch } from "../../hooks/useLectureSearch";
import { COURSE_LEVELS } from "../../utils/courseForm";
import type { CourseFormValues } from "../../types";
import { LectureSearchField } from "./LectureSearchField";

interface CourseFormFieldsProps {
  form: CourseFormValues;
  setField: <K extends keyof CourseFormValues>(key: K, value: CourseFormValues[K]) => void;
  role?: string;
  lecture: ReturnType<typeof useLectureSearch>;
  descriptionLabel: string;
}

export function CourseFormFields({ form, setField, role, lecture, descriptionLabel }: CourseFormFieldsProps) {
  return (
    <div className="flex flex-col gap-4 [&>div]:mb-0 min-w-0">
      <Input
        name="title"
        label="Title"
        type="text"
        value={form.title}
        onChange={(e) => setField("title", e.target.value)}
        required
      />

      <Input
        name="tools"
        label="Tools (comma-separated)"
        type="text"
        value={form.tools}
        onChange={(e) => setField("tools", e.target.value)}
      />

      <div>
        <label htmlFor="level" className="block text-neutral2">
          Level
        </label>
        <select
          id="level"
          value={form.level}
          onChange={(e) => setField("level", e.target.value)}
          className="mt-1 bg-white px-3 py-2 border rounded-md w-full"
          required
        >
          {COURSE_LEVELS.map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </div>

      {role !== "lecture" && <LectureSearchField lecture={lecture} />}

      <div className="flex-1 flex flex-col min-w-0">
        <span className="text-gray-700 mb-1">{descriptionLabel}</span>
        <MarkdownEditor
          value={form.description}
          onChange={(value) => setField("description", value)}
          className="mt-1 flex-1 min-h-[150px]"
        />
      </div>
    </div>
  );
}
