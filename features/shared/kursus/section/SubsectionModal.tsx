"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/features/shared/components/Modal";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";

type SubsectionType = "article" | "quiz" | "tugas";

interface SubsectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseUrl: string;
  onSubmit: (name: string, type: SubsectionType) => void;
  onRedirect?: (name: string, type: SubsectionType) => void; // untuk quiz yang perlu redirect
}

const SUBSECTION_TYPES: { value: SubsectionType; label: string; icon: string }[] = [
  { value: "article", label: "Artikel", icon: "📄" },
  { value: "quiz", label: "Quiz", icon: "❓" },
  { value: "tugas", label: "Tugas", icon: "📝" },
];

const SubsectionModal: React.FC<SubsectionModalProps> = ({
  isOpen,
  onClose,
  baseUrl,
  onSubmit,
  onRedirect,
}) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<SubsectionType | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setName("");
    setType("");
    onClose();
  };

  const handleSubmit = () => {
    if (!name.trim() || !type) {
      return;
    }

    setIsSubmitting(true);

    // Untuk semua tipe (article, quiz, tugas) - tidak redirect, tetap di halaman list section
    onSubmit(name.trim(), type);
    setName("");
    setType("");
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Modal title="Tambah Subsection" isOpen={isOpen} onClose={handleClose}>
      <div className="space-y-4 pt-2">
        <Input
          label="Nama"
          type="text"
          name="name"
          placeholder="Masukkan nama subsection"
          value={name}
          required
          onChange={(e) => setName(e.target.value)}
        />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Kategori
          </label>
          <div className="grid grid-cols-3 gap-3">
            {SUBSECTION_TYPES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setType(item.value)}
                className={`p-3 border-2 rounded-lg transition-all flex flex-col items-center gap-1 ${
                  type === item.value
                    ? "border-primary1 bg-primary1/5"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className={`text-sm font-medium ${
                  type === item.value ? "text-primary1" : "text-gray-700"
                }`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            text="Batal"
            theme="secondary"
            className="flex-1"
            onClick={handleClose}
          />
          <Button
            text={isSubmitting ? "Memuat..." : "Tambah"}
            className="flex-1"
            disabled={!name.trim() || !type || isSubmitting}
            onClick={handleSubmit}
          />
        </div>
      </div>
    </Modal>
  );
};

export default SubsectionModal;