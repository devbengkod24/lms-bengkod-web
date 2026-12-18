import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import Modal from "@/features/shared/components/Modal";
import type { SectionPageState } from "../hooks/useSectionPage";

interface AddSubSectionModalProps {
  page: SectionPageState;
}

export function AddSubSectionModal({ page }: AddSubSectionModalProps) {
  const { isModalSubSectionOpen, handleCloseModalSubSection, handlePostSubSection, subSectionName, setSubSectionName, subSectionCategory, setSubSectionCategory } = page;

  return (
    <Modal
      title="Tambah Sub Section"
      isOpen={isModalSubSectionOpen}
      onClose={handleCloseModalSubSection}
    >
      <div className="mt-4 space-y-4">
        <Input
          label="Nama Sub Section"
          type="text"
          name="subSectionName"
          placeholder="Masukkan Nama Sub Section"
          value={subSectionName}
          required
          onChange={(e) => setSubSectionName(e.target.value)}
        />

        <div>
          <label className="block text-sm font-medium text-neutral2 mb-2">
            Kategori
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSubSectionCategory("article")}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "article"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-blue-300"
                }`}
            >
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24"
                  width="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-blue-600"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <span className="text-sm font-medium text-blue-700">
                Artikel
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubSectionCategory("tugas")}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "tugas"
                ? "border-green-500 bg-green-50"
                : "border-gray-200 hover:border-green-300"
                }`}
            >
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24"
                  width="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-green-600"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <path d="M9 15l2 2 4-4" />
                </svg>
              </div>
              <span className="text-sm font-medium text-green-700">
                Tugas
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubSectionCategory("quiz")}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "quiz"
                ? "border-purple-500 bg-purple-50"
                : "border-gray-200 hover:border-purple-300"
                }`}
            >
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24"
                  width="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-purple-600"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <span className="text-sm font-medium text-purple-700">
                Kuis
              </span>
            </button>
          </div>
        </div>

        <Button
          text="Tambah Sub Section"
          className="w-full"
          onClick={handlePostSubSection}
        />
      </div>
    </Modal>
  );
}
