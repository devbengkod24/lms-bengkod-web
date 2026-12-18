import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import Modal from "@/features/shared/components/Modal";
import type { SectionPageState } from "../hooks/useSectionPage";

interface AddSectionModalProps {
  page: SectionPageState;
}

export function AddSectionModal({ page }: AddSectionModalProps) {
  const { finalQuizSectionId, titleSection, setTitleSection, sectionType, setSectionType, isModalOpen, handleCloseModal, handlePostSection } = page;

  return (
    <Modal
      title="Tambah Section"
      isOpen={isModalOpen}
      onClose={handleCloseModal}
    >
      <div className="mt-4 space-y-4">
        <Input
          label="Nama Section"
          type="text"
          name="title"
          placeholder="Masukkan Nama Section"
          value={titleSection}
          required
          onChange={(e) => setTitleSection(e.target.value)}
        />

        <div>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSectionType("article")}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "article"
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
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </div>
              <span className="text-sm font-medium text-blue-700">
                Section
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSectionType("tugas")}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "tugas"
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
              onClick={() =>
                finalQuizSectionId === null && setSectionType("quiz")
              }
              disabled={finalQuizSectionId !== null}
              className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "quiz"
                ? "border-purple-500 bg-purple-50"
                : "border-gray-200 hover:border-purple-300"
                } ${finalQuizSectionId !== null ? "opacity-40 cursor-not-allowed" : ""}`}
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
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-purple-600"
                >
                  {/* Trofi / piala - ikon untuk Final Quiz */}
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-purple-700">
                Kuis Akhir
              </span>
            </button>
          </div>
          {finalQuizSectionId !== null && (
            <p className="text-xs text-amber-600 mt-2">
              Kursus ini sudah memiliki Final Quiz.
            </p>
          )}
        </div>

        <Button
          text="Tambah Section"
          className="w-full"
          onClick={handlePostSection}
        />
      </div>
    </Modal>
  );
}
