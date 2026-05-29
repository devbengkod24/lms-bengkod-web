"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { getAllImage, addImage } from "@/app/api/imageAsset";
import { ImageSimple } from "@/app/interface/Image";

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
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Upload form states
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
      const responseData = response.data as { data: ImageSimple[]; meta?: { pagination?: { total_pages?: number } } };
      setImages(responseData.data || []);
      setTotalPages(responseData.meta?.pagination?.total_pages || 0);
    } catch (error) {
      console.error("Error fetching images:", error);
      toast.error("Gagal memuat gambar");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage]);

  useEffect(() => {
    if (isOpen && !showUploadForm) {
      fetchImages();
    }
  }, [isOpen, fetchImages, showUploadForm]);

  // Focus trap and ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showUploadForm) {
          setShowUploadForm(false);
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

  const handleImageError = (imageId: number) => {
    setFailedImages((prev) => new Set(prev).add(imageId));
  };

  // File upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const validateAndSetFile = (file: File) => {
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

    try {
      const response = await addImage(formData);
      // addImage returns response.data (already unwrapped by createPostRequest)
      const newImage = response as unknown as ImageSimple;

      // Prepend new image to list
      setImages((prev) => [newImage, ...prev]);

      // Reset upload form
      setShowUploadForm(false);
      setUploadTitle("");
      
      setUploadDescription("");
      setUploadFile(null);

      toast.success("Gambar berhasil diupload");
    } catch (error: any) {
      console.error("Error uploading image:", error);
      // Show more detailed error message
      const errorMsg = error?.data?.message || error?.message || "Gagal mengupload gambar";
      toast.error(errorMsg);
    } finally {
      setIsUploading(false);
    }
  };

  const cancelUpload = () => {
    setShowUploadForm(false);
    setUploadTitle("");
    setUploadDescription("");
    setUploadFile(null);
    setIsDragging(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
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
            {showUploadForm ? "Upload Gambar Baru" : "Pilih Gambar"}
          </h3>
          <button
            onClick={showUploadForm ? cancelUpload : onClose}
            className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {!showUploadForm ? (
          <>
            {/* Search + Upload Button */}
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
                onClick={() => setShowUploadForm(true)}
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
                        onError={() => handleImageError(image.id)}
                      />
                      {failedImages.has(image.id) && (
                        <div className="w-full h-24 bg-gray-200 flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                          </svg>
                        </div>
                      )}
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
                    required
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
                    className={`w-full p-8 border-2 border-dashed rounded-lg transition-colors cursor-pointer ${
                      isDragging
                        ? "border-primary1 bg-primary5"
                        : "border-gray-300 hover:border-primary1/50"
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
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
                            Drag & drop file di sini atau klik untuk pilih
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Format: JPG, PNG, WebP, GIF. Maksimal 10MB
                          </p>
                        </>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleFileChange}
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
    </div>
  );
}
