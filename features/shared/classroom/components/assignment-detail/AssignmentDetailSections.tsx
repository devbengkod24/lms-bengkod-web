import type { ReactNode } from "react";
import type { AssignmentField, SubmittedAnswer } from "../../types/assignmentDetail";
import { groupFields } from "../../utils/assignmentDetail";
import { AssignmentDetailField } from "./AssignmentDetailField";

interface Props {
  fields: AssignmentField[];
  answers?: SubmittedAnswer[];
  editing: boolean;
  graded: boolean;
  textFor: (field: AssignmentField, answer?: SubmittedAnswer) => string;
  files: Record<number, File>;
  onText: (fieldId: number, value: string) => void;
  onFile: (fieldId: number, value?: File) => void;
  footer?: ReactNode;
}

export function AssignmentDetailSections({ fields, answers, editing, graded, textFor, files, onText, onFile, footer }: Props) {
  const groups = groupFields(fields);
  return groups.map(({ title, items }, index) => (
    <section key={title} aria-label={title} className="rounded-2xl border border-line bg-white px-4 shadow-sm sm:px-6">
      <h2 className="border-b border-line py-4 !text-base font-bold text-navy800">{title}</h2>
      <div>
        {items.map((field) => {
          const answer = answers?.find((item) => item.builder_field_id === field.id);
          return <AssignmentDetailField key={field.id} field={field} answer={answer} editing={editing} graded={graded}
            file={files[field.id]} text={textFor(field, answer)}
            onText={(value) => onText(field.id, value)} onFile={(value) => onFile(field.id, value)} />;
        })}
      </div>
      {index === groups.length - 1 && footer && (
        <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-end gap-2 rounded-b-2xl border-t border-line bg-white px-4 py-4 sm:-mx-6 sm:px-6">
          {footer}
        </div>
      )}
    </section>
  ));
}
