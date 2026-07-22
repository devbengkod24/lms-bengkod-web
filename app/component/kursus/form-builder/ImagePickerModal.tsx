"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { getAllImage, addImage, deleteImage } from "@/app/api/imageAsset";
import { ImageSimple } from "@/app/interface/Image";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

interface ImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (image: ImageSimple) => void;
}

export default function ImagePickerModal({
  isOpen,
  onClose,
  onSelect,
}: ImagePickerModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [images, setImages] = useState<ImageSimple[]>([]);
  const [selectedImage, setSelectedImage] = useState<ImageSimple | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const uploadFileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<ImageSimple | null>(null);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAllImage(debouncedSearch, currentPage, 20);
      console.log("API Response:", JSON.stringify(response, null, 2));
      // response from createRequest is already unwrapped to response.data
      // so response = { data: ImageSimple[], meta: { pagination: { total_pages: number } } }
      const responseData = response as {
        data?: ImageSimple[];
        meta?: { pagination?: { total_pages?: number } };
      };
      setImages(responseData.data || []);
      setTotalPages(responseData.meta?.pagination?.total_pages || 0);
    } catch (error) {
      console.error("Error fetching images:", error);
      toast.error(getApiErrorMessage(error, "Gagal memuat gambar"));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage]);

  useEffect(() => {
    if (isOpen) {
      fetchImages();
    }
  }, [isOpen, fetchImages]);

  // Focus trap and ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showUploadForm) {
          setShowUploadForm(false);
          setUploadTitle("");
          setUploadDescription("");
          setUploadFile(null);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, showUploadForm, onClose]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen && !showUploadForm) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen, showUploadForm]);

  const handleSelect = () => {
    if (selectedImage) {
      onSelect(selectedImage);
      onClose();
      // Reset state
      setSelectedImage(null);
      setSearchTerm("");
      setDebouncedSearch("");
    }
  };

  const handleImageClick = (image: ImageSimple) => {
    setSelectedImage(image);
  };

  // File selection for upload form
  const handleUploadFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.");
      return;
    }
    if (file.size > maxSize) {
      toast.error("File lebih dari 10MB");
      return;
    }

    setUploadFile(file);
  };

  // Upload handler
  const handleUpload = async () => {
    if (!uploadTitle.trim()) {
      toast.error("Title harus diisi");
      return;
    }
    if (!uploadFile) {
      toast.error("Pilih file gambar");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("title", uploadTitle);
    formData.append("description", uploadDescription);
    formData.append("file", uploadFile);

    console.log("=== FORM DATA UPLOAD ===");
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    try {
      const response = await addImage(formData);
      // Refresh the image list
      await fetchImages();
      toast.success(getApiSuccessMessage(response, "Gambar berhasil diupload"));

      // Reset upload form and go back to grid
      setShowUploadForm(false);
      setUploadTitle("");
      setUploadDescription("");
      setUploadFile(null);
    } catch (error: any) {
      console.error("Error uploading image:", error);
      toast.error(getApiErrorMessage(error, "Gagal mengupload gambar"));
    } finally {
      setIsUploading(false);
    }
  };

  const cancelUpload = () => {
    setShowUploadForm(false);
    setUploadTitle("");
    setUploadDescription("");
    setUploadFile(null);
  };

  const handleDeleteImage = async (imageId: number) => {
    const image = images.find(img => img.id === imageId);
    setImageToDelete(image || null);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!imageToDelete) return;

    try {
      const response = await deleteImage(imageToDelete.id);
      toast.success(getApiSuccessMessage(response, "Gambar berhasil dihapus"));
      await fetchImages();
      if (selectedImage?.id === imageToDelete.id) setSelectedImage(null);
    } catch (error: any) {
      console.error("Error deleting image:", error);
      toast.error(getApiErrorMessage(error, "Gagal menghapus gambar"));
    } finally {
      setShowDeleteConfirm(false);
      setImageToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setImageToDelete(null);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-[12px] w-full max-w-3xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-primary1">
            {showUploadForm ? "Upload Gambar" : "Pilih Gambar"}
          </h3>
          <button
            onClick={() => {
              if (showUploadForm) {
                cancelUpload();
              } else {
                onClose();
              }
            }}
            className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {!showUploadForm ? (
          <>
            {/* Search + Upload Button - Grid View */}
            <div className="flex items-center gap-3 p-4 border-b border-gray-100">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari gambar..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-[8px] text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                />
              </div>
              <button
                onClick={() => {
                  setShowUploadForm(true);
                  setUploadTitle("");
                  setUploadDescription("");
                  setUploadFile(null);
                }}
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
                <div className="grid grid-cols-4 gap-3">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all flex flex-col group ${
                        selectedImage?.id === image.id
                          ? "border-blue-500 ring-2 ring-blue-200"
                          : "border-gray-200 hover:border-blue-300"
                      }`}
                      onClick={() => handleImageClick(image)}
                    >
                      <div className="h-24 w-full bg-gray-200 flex-shrink-0 overflow-hidden rounded-t-lg">
                        <img
                          src={image.full_url}
                          alt={image.title}
                          className="w-full h-28 object-cover bg-gray-100"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                      <p className="text-xs text-center px-2 py-1.5 truncate bg-white">
                        {image.title}
                      </p>
                      {selectedImage?.id === image.id && (
                        <div className="absolute top-2 right-2 z-10 bg-blue-500 rounded-full p-1">
                          <svg xmlns="http://www.w3.org/2000/svg" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 p-3 border-t border-gray-100">
                <button
                  key="prev-btn"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Prev
                </button>
                <span key="page-indicator" className="text-sm text-gray-600">
                  {currentPage} / {totalPages}
                </span>
                <button
                  key="next-btn"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-[8px] text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <div className="flex items-center gap-3">
                {selectedImage && (
                  <button
                    onClick={() => handleDeleteImage(selectedImage.id)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-[8px] text-sm font-medium transition-all flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" height="14" width="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                      <path d="M9 6V4h6v2"/>
                    </svg>
                    Hapus
                  </button>
                )}
                <button
                  onClick={handleSelect}
                  disabled={!selectedImage}
                  className="px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Pilih
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Upload Form */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Masukkan judul gambar"
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={uploadDescription}
                    onChange={(e) => setUploadDescription(e.target.value)}
                    placeholder="Masukkan deskripsi (opsional)"
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm text-primary1 outline-none focus:border-primary1 transition-colors"
                  />
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload File <span className="text-red-500">*</span>
                  </label>
                  <div
                    className="w-full p-8 border-2 border-dashed border-gray-300 rounded-lg transition-colors cursor-pointer hover:border-primary1/50"
                    onClick={() => uploadFileInputRef.current?.click()}
                  >
                    <div className="flex flex-col items-center justify-center text-center">
                      {uploadFile ? (
                        <div className="flex items-center gap-3">
                          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-gray-700">{uploadFile.name}</p>
                            <p className="text-xs text-gray-500">{(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                          </svg>
                          <p className="text-sm text-gray-500">
                            Klik untuk pilih file
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Format: JPG, PNG, WebP, GIF. Maksimal 10MB
                          </p>
                        </>
                      )}
                    </div>
                    <input
                      ref={uploadFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleUploadFileChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Upload Footer */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
              <button
                onClick={cancelUpload}
                disabled={isUploading}
                className="px-4 py-2 border border-gray-300 rounded-[8px] text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleUpload}
                disabled={isUploading || !uploadTitle.trim() || !uploadFile}
                className="px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-[8px] text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Mengupload...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    Upload
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && imageToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70]">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
                Hapus Gambar?
              </h3>
              <p className="text-sm text-center text-gray-500 mb-6">
                Apakah kamu yakin ingin menghapus gambar {imageToDelete.title} ? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={cancelDelete}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}