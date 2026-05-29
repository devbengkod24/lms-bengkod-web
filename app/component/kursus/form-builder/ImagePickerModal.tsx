"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getAllImage } from "@/app/api/imageAsset";
import { ImageSimple } from "@/app/interface/Image";

interface ImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (imageUrl: string) => void;
}

export default function ImagePickerModal({
  isOpen,
  onClose,
  onSelect,
}: ImagePickerModalProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [images, setImages] = useState<ImageSimple[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImageSimple | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAllImage(searchTerm, currentPage, 20);
      const responseData = response.data as { data: ImageSimple[]; meta?: { pagination?: { total_pages?: number } } };
      setImages(responseData.data || []);
      setTotalPages(responseData.meta?.pagination?.total_pages || 0);
    } catch (error) {
      console.error("Error fetching images:", error);
      toast.error("Gagal memuat gambar");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, currentPage]);

  useEffect(() => {
    if (isOpen) {
      fetchImages();
    }
  }, [isOpen, fetchImages]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleUploadClick = () => {
    // Navigate to asset gambar page for upload
    // After upload, user can come back and select from the list
    router.push("/dashboard/admin/aset-gambar/tambah");
  };

  const handleSelect = () => {
    if (selectedImage) {
      onSelect(selectedImage.full_url);
      onClose();
    }
  };

  const handleImageClick = (image: ImageSimple) => {
    setSelectedImage(image);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[12px] w-full max-w-3xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-primary1">Pilih Gambar</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Search + Upload */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Cari gambar..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-[8px] text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
            />
          </div>
          <button
            onClick={handleUploadClick}
            className="flex items-center gap-2 px-4 py-2 border border-primary1 text-primary1 rounded-[8px] text-sm font-medium hover:bg-primary5 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload Gambar Baru
          </button>
        </div>

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-2 border-primary1 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : images.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <p className="text-sm">Belum ada gambar</p>
              <p className="text-xs mt-1">Klik Upload Gambar Baru untuk menambah</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {images.map((image) => (
                <button
                  key={image.id}
                  onClick={() => handleImageClick(image)}
                  className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage?.id === image.id
                      ? "border-primary1 ring-2 ring-primary1 ring-offset-2"
                      : "border-gray-200 hover:border-primary1/50"
                  }`}
                >
                  <img
                    src={image.full_url}
                    alt={image.title}
                    className="w-full h-24 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  {selectedImage?.id === image.id && (
                    <div className="absolute top-2 right-2 bg-primary1 rounded-full p-1">
                      <svg xmlns="http://www.w3.org/2000/svg" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  )}
                  <p className="text-xs text-gray-600 truncate px-1 py-1 bg-gray-50">{image.title}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-3 border-t border-gray-100">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-gray-600">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-[8px] text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={handleSelect}
            disabled={!selectedImage}
            className="px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Pilih
          </button>
        </div>
      </div>
    </div>
  );
}
