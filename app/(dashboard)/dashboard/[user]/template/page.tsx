"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TEMPLATE_DUMMY, TemplateData } from "@/app/interface/Template";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CATEGORIES = [
  { id: "quiz", label: "Quiz", desc: "Soal pilihan ganda, benar/salah" },
  { id: "tugas", label: "Tugas", desc: "Essay, upload file, project" },
  { id: "artikel", label: "Artikel", desc: "Materi, studi kasus, pengantar" },
];

const TemplateListPage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [templates, setTemplates] = useState<TemplateData[]>(TEMPLATE_DUMMY);

  // Sync localStorage saat mount dan saat storage berubah (dari tab lain / builder)
  useEffect(() => {
    const stored = localStorage.getItem("bengkod_templates");
    const parsed = stored ? JSON.parse(stored) : [];
    const dummyIds = TEMPLATE_DUMMY.map((t) => t.id);
    const withLocal = TEMPLATE_DUMMY.map((d) => {
      const localMatch = parsed.find((t: TemplateData) => t.id === d.id);
      return localMatch || d;
    });
    const onlyInLocal = parsed.filter((t: TemplateData) => !dummyIds.includes(t.id));
    setTemplates([...onlyInLocal, ...withLocal]);
  }, []);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<TemplateData | null>(null);
  const itemsPerPage = 10;

  // Check for template actions toast
  useEffect(() => {
    const deleted = sessionStorage.getItem("template_deleted");
    const saved = sessionStorage.getItem("template_saved");
    if (deleted === "true") {
      sessionStorage.removeItem("template_deleted");
      setTimeout(() => toast.success("Template berhasil dihapus!"), 300);
    } else if (saved) {
      sessionStorage.removeItem("template_saved");
      setTimeout(() => toast.success(saved), 300);
    }
  }, []);

  const filtered = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.desc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const paginatedData = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getCategoryBadge = (category: string) => {
    const labels: Record<string, string> = { quiz: "Quiz", tugas: "Tugas", artikel: "Artikel" };
    return labels[category] || category;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      quiz: "bg-purple-100 text-purple-700",
      tugas: "bg-orange-100 text-orange-700",
      artikel: "bg-blue-100 text-blue-700",
    };
    return colors[category] || "bg-gray-100 text-gray-700";
  };

  const handleDelete = (template: TemplateData) => {
    setTemplateToDelete(template);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (!templateToDelete) return;
    const id = templateToDelete.id;
    // Hapus dari localStorage juga kalau ada
    const stored = localStorage.getItem("bengkod_templates");
    if (stored) {
      const parsed = JSON.parse(stored);
      const filtered = parsed.filter((t: TemplateData) => t.id !== id);
      localStorage.setItem("bengkod_templates", JSON.stringify(filtered));
    }
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    setIsDeleteModalOpen(false);
    setTemplateToDelete(null);
    toast.success("Template berhasil dihapus!");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleOpenModal = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const handleConfirm = () => {
    if (!selectedCategory) return;
    router.push(`/dashboard/admin/template/builder?category=${selectedCategory}`);
    handleCloseModal();
  };

  return (
    <>
      <div className="overflow-x-auto">
        {/* Searching + Button */}
        <div className="flex gap-2 flex-column sm:flex-row flex-wrap items-center justify-between pb-4">
          <div className="relative ml-2">
            <div className="absolute inset-y-0 left-0 flex items-center ps-3 pointer-events-none">
              <svg
                className="w-5 h-5 text-neutral3"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>

            <input
              type="text"
              id="table-search"
              onChange={handleSearchChange}
              className="block w-[200px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
              placeholder="Cari Template"
            />
          </div>
          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
            </svg>
            <p>Buat Template</p>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[250px]">Nama</th>
                <th className="px-6 py-4 text-left font-medium">Deskripsi</th>
                <th className="px-6 py-4 text-center font-medium w-24">Kategori</th>
                <th className="px-6 py-4 text-center font-medium min-w-[140px]">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#888888]">
                    <div className="flex flex-col items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="48" width="48" viewBox="0 0 24 24" className="opacity-30 fill-current text-gray-400">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                      <p>Tidak ada template ditemukan.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((t, index) => {
                  const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr key={t.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 text-[#888888] w-16">{globalIndex}</td>
                      <td className="px-6 py-4 min-w-[250px]">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">{t.name}</p>
                      </td>
                      <td className="px-6 py-4 text-[#888888] max-w-xs whitespace-normal break-words">{t.desc}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-xs font-medium px-3 py-1 rounded-[6px] inline-block ${getCategoryColor(t.category)}`}>
                          {getCategoryBadge(t.category)}
                        </span>
                      </td>
                      <td className="px-6 py-4 min-w-[140px]">
                        <div className="flex gap-1 justify-center flex-wrap">
                          <button
                            onClick={() => router.push(`/dashboard/admin/template/preview/${t.id}`)}
                            className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white">
                              <path d="M12 4C7 4 2.73 7.11 1 11.5 2.73 15.89 7 19 12 19s9.27-3.11 11-7.5C21.27 7.11 17 4 12 4zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                            </svg>
                          </button>
                          <Link
                            href={`/dashboard/admin/template/builder/${t.id}`}
                            className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white">
                              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </Link>
                          <button
                            onClick={() => handleDelete(t)}
                            className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Template"
      >
        <div className="py-4">
          <p className="text-gray-600">
            Apakah Anda yakin ingin menghapus template <strong>"{templateToDelete?.name}"</strong>?
          </p>
          <p className="text-sm text-gray-400 mt-1">Tindakan ini tidak dapat dibatalkan.</p>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={confirmDelete}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-all"
          >
            Hapus
          </button>
        </div>
      </Modal>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      {/* Category Selection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 z-[80]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-[#1E3A8A]">Pilih Kategori Template</h3>
              <p className="text-sm text-[#888888] mt-0.5">Pilih kategori untuk template baru</p>
            </div>

            {/* Options */}
            <div className="px-6 py-4 space-y-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedCategory === cat.id
                      ? "border-[#1E3A8A] bg-[#F0F5FE]"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <p className="font-semibold text-[#1E3A8A]">{cat.label}</p>
                  <p className="text-sm text-[#888888]">{cat.desc}</p>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={handleConfirm}
                disabled={!selectedCategory}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory
                    ? "bg-[#1E3A8A] text-white hover:bg-[#152A66]"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TemplateListPage;