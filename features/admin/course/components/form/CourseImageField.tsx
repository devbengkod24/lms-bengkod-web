import Image from "next/image";
import type { ChangeEventHandler } from "react";
import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import { PREVIEW_IMAGE } from "../../utils/courseForm";

interface CourseImageFieldProps {
  form: { image: string };
  image: { isValid: boolean; failed: boolean; markFailed: () => void; onInput: ChangeEventHandler<HTMLInputElement>; openPicker: () => void };
}

export function CourseImageField({ form, image }: CourseImageFieldProps) {
  return (
    <div className="flex flex-col min-w-0">
      <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
        <div className="w-full lg:flex-1 min-w-0">
          <Input
            name="image"
            label="Image URL"
            type="text"
            value={form.image}
            onChange={image.onInput}
            required
          />
        </div>
        <Button
          className="mb-4 !py-[7px] w-full lg:w-auto"
          text="Choose Image"
          type="button"
          onClick={image.openPicker}
        />
      </div>
      <div className="border rounded-md relative overflow-hidden w-full aspect-video bg-gray-50">
        {form.image === "" ? (
          <Image
            src={PREVIEW_IMAGE.empty}
            alt="Default preview"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : !image.isValid ? (
          <Image
            src={PREVIEW_IMAGE.invalid}
            alt="URL Not Valid"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : image.failed ? (
          <Image
            src={PREVIEW_IMAGE.broken}
            alt="Error preview"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <Image
            src={form.image}
            alt="Preview"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
            onError={image.markFailed}
          />
        )}
      </div>
    </div>
  );
}
