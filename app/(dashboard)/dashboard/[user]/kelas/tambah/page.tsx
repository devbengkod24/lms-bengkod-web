"use client";
import "react-toastify/dist/ReactToastify.css";
import React, { useEffect, useRef, useState } from "react";
import { ClassFormData, EditFormClassroom, Assistant } from "@/app/interface/Kelas";

import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import {
  SelectLecture,
  SelectPath,
  SelectPeriod,
} from "@/app/interface/SelectData";

import { useSearchParams } from "next/navigation";

import InputBasic from "@/app/component/general/InputBasic";
import {
  createClassroom,
  deleteAssistant,
  getSelectLecture,
  getSelectPaths,
  getSelectPeriods,
  postAssistant,
  updateClassroom,
} from "@/app/api/kelas";
import {
  findDetailClassroom,
  getDetailClassroom,
} from "@/app/api/detailClassroom";
import { getAllAssistantData } from "@/app/api/manageUser";

import Cookies from "js-cookie";
import { ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";
import { getAllClassroomCategory } from "@/app/api/clasroomCategory";
import { Step, Stepper } from "@/app/component/general/Stepper";

const DashboardTambahKelasPage: React.FC = () => {
  const searchParams = useSearchParams();
  const IdClassroom = searchParams.get("idClassroom");
  const StatusForm = searchParams.get("status");
  let role_user = Cookies.get("user_role");

  if (role_user == "superadmin") {
    role_user = "admin";
  }

  const [formData, setFormData] = useState<ClassFormData>({
    name: "",
    lecture_id: undefined,
    path_id: undefined,
    period_id: undefined,
    class_category_id: undefined,
    description: "",
    quota: undefined,
    day: undefined,
    time_start: "",
    time_end: "",
    room: "",
    task_percent: undefined,
    uts_percent: undefined,
    uas_percent: undefined,
    start_date: "",
    end_class: "",
    max_absent: undefined,
    total_class_session: undefined,
  });

  const [formDataEdit, setFormDataEdit] = useState<EditFormClassroom>();

  const [selectedDosenId, setSelectedDosenId] = useState<number | undefined>(
    undefined
  );

  const [selectLectureApi, setSelectLectureApi] = useState<SelectLecture[]>([]);
  const [selectPathApi, setSelectPathApi] = useState<SelectPath[]>([]);
  const [selectPeriodApi, setSelectPeriodApi] = useState<SelectPeriod[]>([]);
  const [selectClasroomCategory, setSelectClasroomCategory] = useState<
    ClassroomCategoryResponse[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Assistant search state
  const [selectedAssistants, setSelectedAssistants] = useState<{ id: string; name: string; nim: string }[]>([]);
  const [originalAssistants, setOriginalAssistants] = useState<{ id: string; name: string; nim: string }[]>([]);
  const [assistantSearch, setAssistantSearch] = useState("");
  const [assistantResults, setAssistantResults] = useState<{ id: string; name: string; nim: string }[]>([]);
  const [showAssistantDropdown, setShowAssistantDropdown] = useState(false);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const assistantSearchRef = useRef<HTMLDivElement>(null);

  const [descriptionCharCount, setDescriptionCharCount] = useState<number>(0);
  const maxDescriptionLength = 255;

  const steps: Step[] = [
    { title: "Info Kelas", description: "Informasi indentitas kelas" },
    { title: "Detail Kelas", description: "Informasi detail terkait kelas" },
    { title: "Kontrak Kelas", description: "Kontrak kuliah dan pertemuan" },
  ];
  const [currentStep, setCurrentStep] = useState(1);
  const handleNextStep = () => {
    setCurrentStep(currentStep + 1);
  };
  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const fetchSelectLecture = async () => {
    try {
      const response = await getSelectLecture();
      setSelectLectureApi(response.data);
    } catch (error) {
      console.error("Gagal mengambil data dosen:", error);
    }
  };

  const fetchSelectClasroomCategory = async () => {
    try {
      const response = await getAllClassroomCategory();
      setSelectClasroomCategory(response.data);
    } catch (error) {
      console.error("Gagal mengambil data kategori kelas:", error);
    }
  };

  const fetchSelectPaths = async () => {
    try {
      const response = await getSelectPaths();
      setSelectPathApi(response.data);
    } catch (error) {
      console.error("error", error);
    }
  };

  const fetchSelectPeriods = async () => {
    try {
      const response = await getSelectPeriods();

      setSelectPeriodApi(response.data);
    } catch (error) {
      console.error("error", error);
    }
  };

  // cari nama dosen
  const mapLectureToName = (lectureId: number) => {
    const lecture = selectLectureApi.find((lec) => {
      return lec.id === lectureId; // Langsung membandingkan
    });

    if (lecture) {
    } else {
      console.warn(`Dosen tidak ditemukan untuk ID: ${lectureId}`); // Tidak mencoba mengakses undefined
    }

    return lecture ? lecture.name : "Dosen tidak ditemukan"; // Mengembalikan pesan default jika tidak ditemukan
  };

  const changeFormatTime = (time: string) => {
    if (!time) return "";
    // Backend bisa mengirim "10.00" (titik) atau "10:00:00" (colon).
    // <input type="time"> WAJIB format "HH:MM" dengan colon. Normalisasi ke colon.
    const trimmed = String(time).slice(0, 5).replace(".", ":");
    // Validasi sederhana: HH:MM
    if (/^\d{1,2}:\d{2}$/.test(trimmed)) return trimmed;
    return "";
  };

  // Fungsi untuk menangani perubahan pada input pencarian dosen
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearchTerm(value);
    setIsDropdownOpen(true);
  };

  const handleSelectDosen = (dosenId: number, dosenName: string) => {
    setSelectedDosenId(dosenId); // Mengubah ID dosen yang dipilih

    if (StatusForm) {
      // Jika dalam mode edit, perbarui formDataEdit
      setFormDataEdit((prevData) => ({
        ...prevData,
        lecture_id: dosenId,
      }));
    } else {
      // Jika dalam mode tambah, perbarui formData
      setFormData((prevData) => ({
        ...prevData,
        lecture_id: dosenId,
      }));
    }

    setSearchTerm(dosenName); // Mengubah nama dosen pada input pencarian
    setIsDropdownOpen(false); // Tutup dropdown setelah dipilih
  };

  // Filter dosen berdasarkan pencarian
  const filteredDosenOptions = selectLectureApi.filter((option) =>
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === "description") {
      setDescriptionCharCount(value.length);
    }

    if (StatusForm == "edit") {
      setFormDataEdit((prevData) => {
        const updatedData = {
          ...prevData,
          [name]:
            name === "day" ||
            name === "lecture_id" ||
            name === "class_category_id" ||
            name === "path_id" ||
            name === "period_id" ||
            name === "quota" ||
            name === "task_percent" ||
            name === "uts_percent" ||
            name === "uas_percent" ||
            name === "max_absent"
              ? value === ""
                ? undefined
                : Number(value)
              : value,
        };
        return updatedData;
      });
    } else {
      setFormData((prevData) => {
        const updatedData = {
          ...prevData,
          [name]:
            name === "day" ||
            name === "lecture_id" ||
            name === "path_id" ||
            name === "period_id" ||
            name === "quota" ||
            name === "task_percent" ||
            name === "uts_percent" ||
            name === "uas_percent" ||
            name === "max_absent" ||
            name === "total_class_session"
              ? value === ""
                ? undefined
                : Number(value)
              : value,
        };
        return updatedData;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.lecture_id) {
      console.error("ID dosen tidak boleh kosong");
      toast.error("Pilih dosen sebelum menyimpan.");
      return;
    }

    if (StatusForm === "edit" ? !(formDataEdit as any)?.end_class : !formData.end_class) {
      toast.error("Tanggal selesai kelas wajib diisi.");
      return;
    }

    try {
      let response: any = null;
      if (StatusForm === "edit") {
        response = await updateClassroom(formDataEdit, parseInt(IdClassroom));

        // Sync assistants
        const toAdd = selectedAssistants.filter(
          (sa) => !originalAssistants.some((oa) => oa.id === sa.id)
        );
        const toRemove = originalAssistants.filter(
          (oa) => !selectedAssistants.some((sa) => sa.id === oa.id)
        );

        for (const assistant of toAdd) {
          await postAssistant(parseInt(IdClassroom), assistant.id);
        }
        for (const assistant of toRemove) {
          await deleteAssistant(parseInt(IdClassroom), assistant.id);
        }

        toast.success(getApiSuccessMessage(response, "Berhasil mengubah kelas."));
      } else {
        response = await createClassroom(formData);
        toast.success(getApiSuccessMessage(response, "Berhasil menambahkan kelas."));
      }
      window.location.href = `./`; // Redirect setelah sukses
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menyimpan data. Terjadi kesalahan dalam sistem."));
    }
  };

  useEffect(() => {
    fetchSelectLecture();
    fetchSelectClasroomCategory();
    fetchSelectPaths();
    fetchSelectPeriods();
  }, []);

  // Efek untuk menutup dropdown ketika mengklik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !(dropdownRef.current as any).contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
      if (
        assistantSearchRef.current &&
        !(assistantSearchRef.current as any).contains(event.target)
      ) {
        setShowAssistantDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Debounced assistant search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (assistantSearch.length > 2) {
        setAssistantLoading(true);
        try {
          const response = await getAllAssistantData(assistantSearch, 1, 10);
          const data = response.data;
          const assistants = Array.isArray(data) ? data : data?.data || [];
          const filtered = assistants.filter(
            (a: { id: string; name: string; nim: string }) => !selectedAssistants.some((sa) => sa.id === a.id)
          );
          setAssistantResults(filtered);
          setShowAssistantDropdown(true);
        } catch {
          setAssistantResults([]);
        } finally {
          setAssistantLoading(false);
        }
      } else {
        setAssistantResults([]);
        setShowAssistantDropdown(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [assistantSearch, selectedAssistants]);

  const handleAddAssistant = (assistant: { id: string; name: string; nim: string }) => {
    setSelectedAssistants([...selectedAssistants, assistant]);
    setAssistantSearch("");
    setAssistantResults([]);
    setShowAssistantDropdown(false);
  };

  const handleRemoveAssistant = (id: string) => {
    setSelectedAssistants(selectedAssistants.filter((a) => a.id !== id));
  };

  const getAvatarInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

useEffect(() => {
  if (StatusForm === "edit" && IdClassroom && selectLectureApi.length > 0) {
    findDetailClassroom(IdClassroom, role_user)
      .then(async (response) => {
        if (response && response.data && response.data.length > 0) {
          const classroomData = response.data[0];

          setFormDataEdit({
            name: classroomData.name,
            lecture_id: classroomData.lecture_id,
            path_id: classroomData.path_id,
            class_category_id: classroomData.class_category_id,
            period_id: classroomData.period_id,
            description: classroomData.description,
            quota: classroomData.quota,
            day: classroomData.day,
            time_start: changeFormatTime(classroomData.time_start),
            time_end: changeFormatTime(classroomData.time_end),
            room: classroomData.room,
            task_percent: classroomData.task_percent,
            uts_percent: classroomData.uts_percent,
            uas_percent: classroomData.uas_percent,
            start_date: classroomData.start_date,
            end_class: (classroomData as any).end_class || "",
            max_absent: classroomData.max_absent,
          });

          setSearchTerm(mapLectureToName(classroomData.lecture_id));
          setSelectedDosenId(classroomData.lecture_id);

          // ✅ Fetch asisten via getDetailClassroom
          try {
            const detailRes = await getDetailClassroom(IdClassroom, role_user);
            const assistants = detailRes?.data?.assistants ?? [];
            const mapped = assistants.map((a: Assistant) => ({
              id: String(a.id ?? ""),
              name: a.name,
              nim: a.nim,
            }));
            setSelectedAssistants(mapped);
            setOriginalAssistants(mapped);
          } catch (err) {
            console.error("Gagal fetch asisten:", err);
            setSelectedAssistants([]);
            setOriginalAssistants([]);
          }

        } else {
          toast.error(getApiErrorMessage(response, "Data kelas tidak ditemukan"));
        }
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Gagal memuat detail kelas.")));
  }
}, [StatusForm, IdClassroom, selectLectureApi]);

  useEffect(() => {
    if (StatusForm === "edit" && selectLectureApi.length > 0 && IdClassroom) {
      findDetailClassroom(IdClassroom, role_user)
        .then((response) => {
          if (response) {
            const classroomData = response.data[0];

            const mappedLectureId = classroomData.lecture_id;

            setFormData((prevData) => ({
              ...prevData,
              lecture_id: mappedLectureId,
            }));
            setSelectedDosenId(mappedLectureId);
          } else {
            toast.error(getApiErrorMessage(response, "Data kelas tidak ditemukan"));
          }
        })
        .catch((error) => {
          console.error("Error fetching classroom details:", error);
          toast.error(getApiErrorMessage(error, "2Gagal memuat detail kelas catch 2"));
        });
    }
  }, [StatusForm, selectLectureApi, IdClassroom]); // Dependensi termasuk selectLectureApi

  return (
    <>
      <Stepper
        steps={steps}
        currentStep={currentStep}
        className="flex justify-center w-full"
      />

      <form
        className="max-w-5xl flex flex-col gap-4 mt-6"
        onSubmit={handleSubmit}
      >
        {/* Info Kelas */}
        {currentStep == 1 && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 mt-2">
              {/* nama */}
              <div>
                <InputBasic
                  type="text"
                  label="Nama"
                  name="name"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.name || ""
                      : formData.name
                  }
                  onChange={handleChange}
                  required
                />
                {/* dosen */}
                <div className="block" ref={dropdownRef}>
                  <InputBasic
                    type="text"
                    label="Cari Dosen"
                    name="searchDosen"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() => setIsDropdownOpen(true)}
                  />

                  {isDropdownOpen && (
                    <div className="absolute z-10 w-[90%] sm:w-[40%] mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                      {filteredDosenOptions.length > 0 ? (
                        filteredDosenOptions.map((option) => (
                          <div
                            key={option.id}
                            className="cursor-pointer p-2 hover:bg-gray-100"
                            onClick={() =>
                              handleSelectDosen(option.id, option.name)
                            }
                          >
                            {option.name}
                          </div>
                        ))
                      ) : (
                        <div className="p-2 text-gray-500">
                          Tidak ada dosen yang cocok
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {/* Kategori Kelas */}
                <div className="mt-3">
                  <label
                    htmlFor="class_category_id"
                    className="block text-neutral2"
                  >
                    Kategori Kelas
                  </label>
                  <select
                    name="class_category_id"
                    id="class_category_id"
                    className="mt-1 block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                    value={
                      StatusForm === "edit"
                        ? formDataEdit?.class_category_id || ""
                        : formData.class_category_id
                    }
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Kategori Kelas</option>
                    {selectClasroomCategory.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
                {/* path */}
                <div className="mt-3">
                  <label htmlFor="path_id" className="block text-neutral2">
                    Path kursus
                  </label>
                  <select
                    name="path_id"
                    id="path_id"
                    className="mt-1 block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                    value={
                      StatusForm === "edit"
                        ? formDataEdit?.path_id || ""
                        : formData.path_id
                    }
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Path Kursus</option>
                    {selectPathApi.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
                {/* periode */}
                <div className="mt-3">
                  <label htmlFor="period_id" className="block text-neutral2">
                    Periode Kelas
                  </label>
                  <select
                    name="period_id"
                    id="period_id"
                    className="mt-1 block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                    value={
                      StatusForm === "edit"
                        ? formDataEdit?.period_id || ""
                        : formData.period_id
                    }
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Periode Kelas</option>
                    {selectPeriodApi.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.period}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {/* deskripsi */}
              <div className="h-full mt-3 mb-4 sm:mt-0 sm:mb-4">
                <label htmlFor="description" className="block text-neutral2">
                  Deskripsi
                </label>
                <textarea
                  name="description"
                  id="description"
                  className="h-[35%] mt-1 shadow-sm block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.description || ""
                      : formData.description
                  }
                  onChange={handleChange}
                  maxLength={maxDescriptionLength}
                  required
                ></textarea>
                <div
                  className={`text-sm mt-1 ${
                    descriptionCharCount == maxDescriptionLength
                      ? "text-red-500"
                      : "text-neutral2"
                  }`}
                >
                  {descriptionCharCount}/{maxDescriptionLength} karakter
                </div>

                {/* Asisten Pengampu */}
                <div className="mt-4" ref={assistantSearchRef}>
                  <InputBasic
                    type="text"
                    label="Asisten Pengampu"
                    name="searchAssistant"
                    value={assistantSearch}
                    onChange={(e) => setAssistantSearch(e.target.value)}
                    placeholder="Cari asisten (nama/NIM)..."
                  />

                  {showAssistantDropdown && assistantResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-32 overflow-auto">
                      {assistantResults.map((assistant) => (
                        <div
                          key={assistant.id}
                          className="cursor-pointer px-3 py-2 hover:bg-gray-100 text-sm"
                          onClick={() => handleAddAssistant(assistant)}
                        >
                          <span className="font-medium">{assistant.name}</span>
                          <span className="text-gray-500 ml-2">({assistant.nim})</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {showAssistantDropdown && assistantResults.length === 0 && assistantSearch.length > 2 && !assistantLoading && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-2 text-gray-500 text-sm">
                      Tidak ada hasil
                    </div>
                  )}

                  {selectedAssistants.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedAssistants.map((assistant) => (
                        <div
                          key={assistant.id}
                          className="flex items-center gap-2 bg-[#EEF2FF] border border-[#C7D2FE] rounded-full px-3 py-1.5"
                        >
                          <span className="text-xs font-medium text-gray-900">{assistant.name}</span>
                          <span className="text-xs text-gray-500">({assistant.nim})</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAssistant(assistant.id)}
                            className="ml-1 text-gray-400 hover:text-gray-700 font-bold"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Detail Kelas */}
        {currentStep == 2 && (
          <div>
            <div className="grid grid-cols-2 gap-x-4 mt-2">
              {/* kuota */}
              <InputBasic
                type="number"
                label="Kuota"
                name="quota"
                value={
                  StatusForm === "edit"
                    ? formDataEdit?.quota || ""
                    : formData.quota
                }
                onChange={handleChange}
                required
              />

              {/* jam mulai */}
              <InputBasic
                type="time"
                label="Jam Mulai"
                name="time_start"
                value={
                  StatusForm === "edit"
                    ? formDataEdit?.time_start || ""
                    : formData.time_start
                }
                onChange={handleChange}
                required
              />

              {/* Hari */}
              <div>
                <label htmlFor="day" className="block text-neutral2">
                  Hari
                </label>
                <select
                  name="day"
                  id="day"
                  className="mt-1 block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.day || ""
                      : formData.day
                  }
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih Hari</option>
                  <option value={1}>Senin</option>
                  <option value={2}>Selasa</option>
                  <option value={3}>Rabu</option>
                  <option value={4}>Kamis</option>
                  <option value={5}>Jumat</option>
                  <option value={6}>Sabtu</option>
                  <option value={0}>Minggu</option>
                </select>
              </div>

              <InputBasic
                type="time"
                label="Jam selesai"
                name="time_end"
                value={
                  StatusForm === "edit"
                    ? formDataEdit?.time_end || ""
                    : formData.time_end
                }
                onChange={handleChange}
                required
              />
              <InputBasic
                type="text"
                label="Ruangan"
                name="room"
                value={
                  StatusForm === "edit"
                    ? formDataEdit?.room || ""
                    : formData.room
                }
                onChange={handleChange}
                required
              />
            </div>
          </div>
        )}

        {/* Kontrak Kelas */}
        {currentStep == 3 && (
          <div className="grid grid-cols-2 gap-x-4">
            <div>
              <p className="font-semibold text-neutral2 text-base">
                Kontrak Kuliah
              </p>
              <p className="text-neutral3 text-sm">
                Presentase untuk penghitungan nilai akhir
              </p>
              <div className="flex flex-col gap-x-4 mt-2">
                <InputBasic
                  type="number"
                  label="Tugas"
                  name="task_percent"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.task_percent || ""
                      : formData.task_percent
                  }
                  onChange={handleChange}
                  required
                />
                <InputBasic
                  type="number"
                  label="UTS"
                  name="uts_percent"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.uts_percent || ""
                      : formData.uts_percent
                  }
                  onChange={handleChange}
                  required
                />
                <InputBasic
                  type="number"
                  label="UAS"
                  name="uas_percent"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.uas_percent || ""
                      : formData.uas_percent
                  }
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div>
              <p className="font-semibold text-neutral2 text-base">
                Kontrak Pertemuan
              </p>
              <p className="text-neutral3 text-sm">Ketentuan penjadwalan</p>
              <div className="flex flex-col gap-x-4 mt-2">
                <InputBasic
                  type="number"
                  label="Maksimal izin"
                  name="max_absent"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.max_absent || ""
                      : formData.max_absent
                  }
                  onChange={handleChange}
                  required
                />

                {StatusForm ? (
                  <></>
                ) : (
                  <InputBasic
                    type="number"
                    label="Jumlah Pertemuan"
                    name="total_class_session"
                    value={formData.total_class_session}
                    onChange={handleChange}
                    required
                  />
                )}

                <InputBasic
                  type="date"
                  label="Mulai Pertemuan"
                  name="start_date"
                  value={
                    StatusForm === "edit"
                      ? formDataEdit?.start_date || ""
                      : formData.start_date
                  }
                  onChange={handleChange}
                  required
                />

                <InputBasic
                  type="date"
                  label="Tanggal Selesai Kelas"
                  name="end_class"
                  value={
                    StatusForm === "edit"
                      ? (formDataEdit as any)?.end_class || ""
                      : formData.end_class
                  }
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-4">
          {currentStep > 1 && (
            <Button text="Kembali" type="button" onClick={handlePrevStep} />
          )}
          {currentStep < steps.length && (
            <>
              <div></div>
              <Button
                text="Selanjutnya"
                type="button"
                onClick={handleNextStep}
                className={
                  currentStep === 1
                    ? !(StatusForm === "edit"
                        ? formDataEdit?.name &&
                          formDataEdit?.lecture_id &&
                          formDataEdit?.class_category_id &&
                          formDataEdit?.path_id &&
                          formDataEdit?.period_id &&
                          formDataEdit?.description &&
                          formDataEdit.name.trim() !== "" &&
                          formDataEdit.description.trim() !== ""
                        : formData.name &&
                          formData.lecture_id &&
                          formData.class_category_id &&
                          formData.path_id &&
                          formData.period_id &&
                          formData.description &&
                          formData.name.trim() !== "" &&
                          formData.description.trim() !== "")
                      ? "!bg-neutral4"
                      : "!bg-primary1"
                    : currentStep === 2
                    ? !(StatusForm === "edit"
                        ? formDataEdit?.quota &&
                          formDataEdit?.time_start &&
                          (formDataEdit?.day || formDataEdit?.day === 0) &&
                          formDataEdit?.time_end &&
                          formDataEdit?.room &&
                          formDataEdit.room.trim() !== ""
                        : formData.quota &&
                          formData.time_start &&
                          (formData.day || formData.day === 0) &&
                          formData.time_end &&
                          formData.room &&
                          formData.room.trim() !== "")
                      ? "!bg-neutral4"
                      : "!bg-primary1"
                    : "primary"
                }
                disabled={
                  (currentStep === 1 &&
                    !(StatusForm === "edit"
                      ? formDataEdit?.name &&
                        formDataEdit?.lecture_id &&
                        formDataEdit?.class_category_id &&
                        formDataEdit?.path_id &&
                        formDataEdit?.period_id &&
                        formDataEdit?.description &&
                        formDataEdit.name.trim() !== "" &&
                        formDataEdit.description.trim() !== ""
                      : formData.name &&
                        formData.lecture_id &&
                        formData.class_category_id &&
                        formData.path_id &&
                        formData.period_id &&
                        formData.description &&
                        formData.name.trim() !== "" &&
                        formData.description.trim() !== "")) ||
                  (currentStep === 2 &&
                    !(StatusForm === "edit"
                      ? formDataEdit?.quota &&
                        formDataEdit?.time_start &&
                        (formDataEdit?.day || formDataEdit?.day === 0) &&
                        formDataEdit?.time_end &&
                        formDataEdit?.room &&
                        formDataEdit.room.trim() !== ""
                      : formData.quota &&
                        formData.time_start &&
                        (formData.day || formData.day === 0) &&
                        formData.time_end &&
                        formData.room &&
                        formData.room.trim() !== ""))
                }
              />
            </>
          )}
          {currentStep == steps.length && (
            <div className="text-end">
              <Button
                text={StatusForm == "edit" ? "Update Kelas" : "Tambah Kelas"}
                type="submit"
                className={
                  !(
                    (StatusForm === "edit"
                      ? formDataEdit?.task_percent
                      : formData.task_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.uts_percent
                      : formData.uts_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.uas_percent
                      : formData.uas_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.max_absent
                      : formData.max_absent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.start_date
                      : formData.start_date) &&
                    (StatusForm === "edit"
                      ? (formDataEdit as any)?.end_class
                      : formData.end_class) &&
                    (StatusForm === "edit" ||
                      (formData.total_class_session !== undefined &&
                        formData.total_class_session !== null &&
                        formData.total_class_session !== null))
                  )
                    ? "!bg-neutral4"
                    : "!bg-primary1"
                }
                disabled={
                  !(
                    (StatusForm === "edit"
                      ? formDataEdit?.task_percent
                      : formData.task_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.uts_percent
                      : formData.uts_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.uas_percent
                      : formData.uas_percent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.max_absent
                      : formData.max_absent) &&
                    (StatusForm === "edit"
                      ? formDataEdit?.start_date
                      : formData.start_date) &&
                    (StatusForm === "edit"
                      ? (formDataEdit as any)?.end_class
                      : formData.end_class) &&
                    (StatusForm === "edit" ||
                      (formData.total_class_session !== undefined &&
                        formData.total_class_session !== null &&
                        formData.total_class_session !== null))
                  )
                }
              />
            </div>
          )}
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardTambahKelasPage;
