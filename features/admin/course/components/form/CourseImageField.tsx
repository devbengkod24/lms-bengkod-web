import Image from "next/image";
import type { ChangeEventHandler } from "react";
import { RiImageLine } from "@remixicon/react";
import { field, heading, label, secondary } from "../styles";

interface CourseImageFieldProps {
  form: { image: string };
  image: { isValid: boolean; failed: boolean; markFailed: () => void; onInput: ChangeEventHandler<HTMLInputElement>; openPicker: () => void };
}

export function CourseImageField({ form, image }: CourseImageFieldProps) {
  return (
    <div className="min-w-0 self-start border-x border-b border-line bg-white lg:row-span-2 lg:rounded-xl lg:border-t">
      <h2 className={heading}>Media kursus</h2>
      <div className="space-y-3 p-5">
        <div>
          <label htmlFor="image" className={label}>URL gambar kursus *</label>
          <input id="image" name="image" className={field} type="text" required placeholder="Tempel URL gambar"
            value={form.image} onChange={image.onInput} aria-invalid={!image.isValid} aria-describedby="image-help" />
          <p id="image-help" className="mt-2 !text-xs leading-5 text-muted-foreground">Gambar tampil sebagai sampul di katalog kursus.</p>
        </div>
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg border border-dashed border-lineStrong bg-slate-50 text-center">
          {!form.image ? (
            <RiImageLine size={32} aria-hidden className="text-muted-foreground" />
          ) : !image.isValid || image.failed ? (
            <p role="alert" className="px-4 !text-sm text-danger">
              {!image.isValid ? "URL tidak valid atau domain belum diizinkan. Pilih gambar dari aset." : "Gambar gagal dimuat. Periksa URL atau pilih gambar lain."}
            </p>
          ) : (
            <Image src={form.image} alt="Pratinjau sampul kursus" fill unoptimized className="object-cover" onError={image.markFailed} />
          )}
        </div>
        <button type="button" onClick={image.openPicker} className={`${secondary} w-full`}>
          <RiImageLine size={16} aria-hidden />Pilih dari aset
        </button>
      </div>
    </div>
  );
}
