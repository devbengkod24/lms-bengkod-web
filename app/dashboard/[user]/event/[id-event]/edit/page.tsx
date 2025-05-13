"use client";
import React, { use, useEffect, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import { editAdminEvent, getEvent } from "@/app/api/event";
import { EventForm } from "@/app/interface/Event";
import TextArea from "@/app/component/general/TextArea";
import { useParams } from "next/navigation";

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

  const handlePostKursus = async (e) => {
    e.preventDefault();

    if (!isValidDomainImage) {
      toast.error(
        "Invalid image URL or background URL. Please use allowed domains."
      );
      return;
    }

    try {
      await editAdminEvent(idEvent, form);
      toast.success("Berhasil simpan kursus");
      window.location.href = "./../";
    } catch (error) {
      toast.error(`Gagal simpan kursus: ${error.message}`);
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
        toast.error(`Gagal mendapatkan data event: ${error.message}`);
      }
    };
    fetchGetEvent();
  }, [idEvent]);

  return (
    <>
      <form onSubmit={handlePostKursus} className="max-w-7xl">
        <div className="mb-4">
          <Input
            name="image"
            label="Image URL"
            type="text"
            value={form.image}
            onChange={handleImageChange}
            required
          />
          <div className="border p-4 rounded-md">
            {form.image[0] === "" ? (
              <Image
                src={defaultImage}
                alt="Default preview"
                className="w-full"
                width={800}
                height={500}
              />
            ) : !isValidDomainImage ? (
              <Image
                src={urlNotValidImage}
                alt="URL Not Valid"
                className="w-full"
                width={800}
                height={500}
              />
            ) : errorLoadingImage ? (
              <Image
                src={errorImage}
                alt="Error preview"
                className="w-full"
                width={800}
                height={500}
              />
            ) : (
              <Image
                src={form.image[0]}
                alt="Preview"
                className="w-full"
                width={800}
                height={500}
                onError={() => setErrorLoadingImage(true)}
              />
            )}
          </div>
        </div>

        <div className="gap-x-4">
          <Input
            name="title"
            label="Title"
            type="text"
            value={form.title}
            onChange={handleTitleChange}
            required
          />
        </div>

        <div className="mb-4">
          <Input
            name="date_event"
            label="Event Date"
            type="date"
            value={form.date_event}
            onChange={handleDateEventChange}
            required
          />
        </div>

        <div className="mb-4">
          <span className="text-gray-700">Description</span>
          <TextArea
            name="description"
            value={form.description}
            onChange={handleDescriptionChange}
            className={`block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm`}
          />
        </div>

        <div className="text-end">
          <Button text="Simpan Kursus" type="submit" />
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardEditEventPage;
