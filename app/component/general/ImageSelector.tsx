import Image from "next/image";
import Input from "./Input";
import { useEffect, useState } from "react";
import Button from "./Button";
import { getAllImage } from "@/app/api/imageAsset";
import { toast } from "react-toastify";

interface ImageSelectorProps {
  onClose: () => void;
  onSelect: (img: {
    title: string;
    file: string;
    path_name: string;
    full_url: string;
  }) => void;
}

const ImageSelector = ({ onClose, onSelect }: ImageSelectorProps) => {
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [images, setImages] = useState<
    {
      title: string;
      file: string;
      path_name: string;
      full_url: string;
    }[]
  >([]);

  const fetchImages = async () => {
    try {
      const response = await getAllImage(searchQuery, 1, 40);
      setImages(response.data);
    } catch (error) {
      toast.error(error.data.error);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [searchQuery]);

  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] overflow-hidden">
        <div className="h-full flex flex-col">
          {/* Top Section - Search and Title */}
          <div className="p-4 border-b">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-gray-800">
                Select an Image
              </h3>
              {/* Close button */}
              <div className="w-full sm:w-auto flex flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="Search images..."
                  className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => setSearchQuery(e.target.value)}
                  value={searchQuery}
                />
                <button
                  onClick={onClose}
                  className="top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-6 h-6 text-gray-500"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
            {/* Image Grid Section */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedImage(img);
                      setDetailsOpen(true);
                    }}
                    className={`relative cursor-pointer rounded-lg overflow-hidden ${
                      selectedImage?.full_url === img.full_url
                        ? "ring-2 ring-blue-500"
                        : ""
                    }`}
                  >
                    <div className="relative aspect-square group w-full">
                      <Image
                        className="object-cover w-full h-full"
                        src={img.full_url}
                        alt={img.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        loading="lazy"
                        priority={false}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end">
                        <p className="text-white text-sm p-2 truncate w-full bg-black/20">
                          {img.title}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating button on mobile */}
            {selectedImage && (
              <button
                className="md:hidden fixed bottom-4 right-4 bg-blue-500 text-white p-3 rounded-full shadow-lg z-50"
                onClick={() => setDetailsOpen(!detailsOpen)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </button>
            )}

            {/* Details Panel - Slides up on mobile */}
            {selectedImage && (
              <div
                className={`fixed md:relative bottom-0 left-0 right-0 md:w-80 bg-white transition-transform duration-300 ease-in-out ${
                  detailsOpen
                    ? "translate-y-0"
                    : "translate-y-full md:translate-y-0"
                } md:border-l flex flex-col`}
              >
                {/* Mobile handle */}
                <div className="md:hidden w-full h-6 flex items-center justify-center border-t">
                  <div className="w-12 h-1 rounded-full bg-gray-300"></div>
                </div>

                <div className="p-4 overflow-y-auto max-h-[70vh] md:max-h-[calc(90vh-8rem)] flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    Image Details
                  </h3>
                  <div className="flex flex-col">
                    <div className="mb-6">
                      <div className="relative w-full pt-[56.25%] mb-3">
                        <Image
                          fill
                          src={selectedImage.full_url}
                          className="absolute top-0 left-0 w-full h-full object-cover rounded-lg"
                          alt={selectedImage.title}
                          loading="lazy"
                        />
                      </div>
                      <p className="font-medium">{selectedImage.filename}</p>
                      {/* <p className="text-sm text-gray-600">
                        {selectedImage.datePublish}
                      </p> */}
                      {/* <p className="text-sm text-gray-600">
                        {selectedImage.sizePixel}
                      </p> */}
                      {/* <p className="text-sm text-gray-600">
                        {selectedImage.sizeMB} MB
                      </p> */}
                    </div>
                    <div className="space-y-4">
                      <Input
                        label="Title"
                        type="text"
                        name="title"
                        value={selectedImage.title}
                        className="w-full"
                      />
                      <Input
                        label="URL"
                        type="text"
                        name="url"
                        value={selectedImage.full_url}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-4 border-t bg-gray-50">
                  <div className="flex gap-2">
                    <Button
                      text="Select"
                      theme="primary"
                      onClick={() => {
                        onSelect({
                          full_url: selectedImage.full_url,
                          title: selectedImage.title,
                          file: selectedImage.filename,
                          path_name: selectedImage.path_name,
                        });
                        onClose();
                      }}
                    />
                    <Button
                      text={"Cancel"}
                      theme="tertiary"
                      onClick={() => setDetailsOpen(!detailsOpen)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageSelector;
