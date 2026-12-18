import { RiImageLine } from "@remixicon/react";
import { outline } from "../StatePanel";

export const field = "block h-11 w-full rounded-lg border border-lineStrong bg-white px-3 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";
export const labelStyle = "mb-2 block !text-sm text-text";
export const heading = "border-b border-line px-5 py-4 !text-base font-semibold leading-6";

interface ImageUrlFieldProps {
  label: string;
  name: string;
  value: string;
  required?: boolean;
  onChange: (value: string) => void;
  onChoose: () => void;
}

export function ImageUrlField({ label, name, value, required, onChange, onChoose }: ImageUrlFieldProps) {
  return (
    <div>
      <label className={labelStyle} htmlFor={name}>{label}{required && " *"}</label>
      <input id={name} name={name} value={value} required={required} onChange={event => onChange(event.target.value)}
        placeholder="Tempel URL gambar" className={field} />
      <button type="button" className={`${outline} mt-2 w-full border-dashed bg-slate-50`} onClick={onChoose}>
        <RiImageLine size={16} aria-hidden /> Pilih dari aset<span className="sr-only"> untuk {label}</span>
      </button>
    </div>
  );
}
