import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";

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
    <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
      <div className="w-full">
        <Input
          label={label}
          type="text"
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
        />
      </div>
      <Button className="mb-4 !py-[7px] w-full lg:w-1/2" text="Choose Image" type="button" onClick={onChoose} />
    </div>
  );
}
