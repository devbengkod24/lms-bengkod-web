"use client";
import React, { use, useEffect, useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import { editAdminEvent, getEvent } from "@/app/api/event";
import { EventForm } from "@/app/interface/Event";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import TextArea from "@/features/shared/components/TextArea";
import { useParams } from "next/navigation";
import ImageSelector from "@/features/shared/components/ImageSelector";

const DashboardEditEventPage = () => {
  const params = useParams();
  const idEvent = Number(params["id-event"]);

  const [form, setForm] = useState<EventForm>({
    image: [],
    title: "",
    description: "",
    date_event: "",
  });
  const [isValidDomainImage, setIsValidDomainImage] = useState(true);
  const [errorLoadingImage, setErrorLoadingImage] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const defaultImage = "/img/default-kursus/gambar-kosong.png";
  const errorImage = "/img/default-kursus/gambar-rusak.png";
  const urlNotValidImage = "/img/default-kursus/gambar-url-tidak-valid.png";

  // Allowed domains from environment variable
  const allowedDomains = process.env.NEXT_PUBLIC_IMAGE_DOMAINS.split(",");

  const validateDomain = (url) => {
    try {
      const domain = new URL(url).hostname;
      return allowedDomains.includes(domain);
    } catch {
      return false;
    }
  };

  const handleImageChange = (e) => {
    const url = e.target.value;
    setForm((prev) => ({ ...prev, image: [url] }));
    setIsValidDomainImage(validateDomain(url));
    setErrorLoadingImage(false);
  };

  const handleTitleChange = (e) => {
    setForm((prev) => ({ ...prev, title: e.target.value }));
  };

  const handleDescriptionChange = (e) => {
    setForm((prev) => ({ ...prev, description: e.target.value }));
  };

  const handleDateEventChange = (e) => {
    setForm((prev) => ({ ...prev, date_event: e.target.value }));
  };

  const handlePostEvent = async (e) => {
    e.preventDefault();

    if (!isValidDomainImage) {
      toast.error(
        "Invalid image URL or background URL. Please use allowed domains."
      );
      return;
    }

    try {
      const response = await editAdminEvent(idEvent, form);
      toast.success(getApiSuccessMessage(response, "Berhasil simpan event"));
      window.location.href = "./../";
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal simpan event"));
    }
  };

  useEffect(() => {
    const fetchGetEvent = async () => {
      try {
        const response = await getEvent(idEvent);
        setForm({
          image: [response.data.images[0]?.image || ""],
          title: response.data.title,
          description: response.data.description,
          date_event: response.data.date_event,
        });
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal mendapatkan data event"));
      }
    };
    fetchGetEvent();
  }, [idEvent]);

  return (
    <>
      <form onSubmit={handlePostEvent} className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-4 items-stretch">
          {/* Left column: Title, Date, Description */}
          <div className="flex flex-col gap-4 min-w-0">
            <Input
              name="title"
              label="Title"
              type="text"
              value={form.title}
              onChange={handleTitleChange}
              required
            />

            <Input
              name="date_event"
              label="Event Date"
              type="date"
              value={form.date_event}
              onChange={handleDateEventChange}
              required
            />

            <div className="flex-1 flex flex-col min-w-0">
              <span className="text-gray-700 mb-1">Description</span>
              <TextArea
                name="description"
                value={form.description}
                onChange={handleDescriptionChange}
                className={`block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm flex-1 min-h-[260px] resize-none`}
              />
            </div>
          </div>

          {/* Right column: Image URL + Button + Preview */}
          <div className="flex flex-col min-w-0">
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full lg:flex-1 min-w-0">
                <Input
                  name="image"
                  label="Image URL"
                  type="text"
                  value={form.image}
                  onChange={handleImageChange}
                  required
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-auto"
                text="Choose Image"
                type="button"
                onClick={() => setIsModalOpen(true)}
              />
            </div>
            <div className="border p-4 rounded-md flex-1 relative overflow-hidden min-h-[320px] bg-gray-50">
              {form.image[0] === "" ? (
                <Image
                  src={defaultImage}
                  alt="Default preview"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : !isValidDomainImage ? (
                <Image
                  src={urlNotValidImage}
                  alt="URL Not Valid"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : errorLoadingImage ? (
                <Image
                  src={errorImage}
                  alt="Error preview"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <Image
                  src={form.image[0]}
                  alt="Preview"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onError={() => setErrorLoadingImage(true)}
                />
              )}
            </div>
          </div>
        </div>

        <div className="text-end">
          <Button text="Simpan Event" type="submit" />
        </div>
      </form>

      {isModalOpen && (
        <ImageSelector
          onClose={() => setIsModalOpen(false)}
          onSelect={(img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }) => {
            const url = img.full_url;
            setForm((prev) => ({ ...prev, image: [url] }));
            setIsValidDomainImage(validateDomain(url));
            setErrorLoadingImage(false);
            setIsModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default DashboardEditEventPage;
