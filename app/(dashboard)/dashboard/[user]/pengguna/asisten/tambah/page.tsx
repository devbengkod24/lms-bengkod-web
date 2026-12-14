"use client";

import {
  createAssitant,
  findAssistantData,
  updateAssistant,
} from "@/app/api/manageUser";
import {
  UpAsistenData,
  stripAssistantPrefix,
  ensureAssistantPrefix,
} from "@/app/interface/UserManagement";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DashboardTambahPenggunaAdminPage = () => {
  const searchParams = useSearchParams();
  const IdAssistant = searchParams.get("idAssistant");
  const StatusForm = searchParams.get("status");

  const [passwordMatch, setPasswordMatch] = useState(true);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordValid, setIsPasswordValid] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInProgress = useRef(false);

  const [formData, setFormData] = useState<UpAsistenData>({
    id: undefined,
    identity_code: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    is_active: true,
  });

  const [formDataEdit, setFormDataEdit] = useState<UpAsistenData>();
  const isEditReady = formDataEdit?.id !== undefined && String(formDataEdit.id) === IdAssistant;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (StatusForm) {
      setFormDataEdit((prevData) => ({ ...prevData, [name]: value }));
      if (name === "password" || name === "confirmPassword") {
        setPasswordMatch(
          name === "confirmPassword"
            ? value === formDataEdit?.password
            : confirmPassword === value
        );
      }
    } else {
      setFormData((prevData) => ({ ...prevData, [name]: value }));
      if (name === "password") setIsPasswordValid(value.length >= 8);
      if (name === "password" || name === "confirmPassword") {
        setPasswordMatch(
          name === "confirmPassword"
            ? value === formData.password
            : confirmPassword === value
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitInProgress.current || (StatusForm && !isEditReady)) return;

    if (!StatusForm && !isPasswordValid) {
      toast.error("Password harus minimal 8 karakter");
      return;
    }
    if (confirmPassword && !passwordMatch) {
      toast.error("Konfirmasi password tidak sesuai");
      return;
    }

    const { id, name, identity_code, email, phone, password, is_active } =
      StatusForm ? formDataEdit : formData;
    if (!name || !identity_code || !email || (!StatusForm && !password)) {
      toast.error("Form belum lengkap");
      return;
    }

    const payload: UpAsistenData = {
      id,
      identity_code: ensureAssistantPrefix(identity_code),
      name,
      email,
      phone: phone?.trim() || null,
      is_active: StatusForm ? is_active : is_active ?? true,
      password: StatusForm && !(password?.length >= 8) ? undefined : password,
    };

    submitInProgress.current = true;
    setIsSubmitting(true);
    try {
      const response = StatusForm
        ? await updateAssistant(payload, id)
        : await createAssitant(payload);
      const successMessage = StatusForm
        ? "Berhasil mengubah asisten!"
        : "Berhasil menambahkan asisten!";
      toast.success(getApiSuccessMessage(response, successMessage));
      window.location.href = "./";
    } catch (error) {
      submitInProgress.current = false;
      setIsSubmitting(false);
      const errorMessage = StatusForm
        ? "Gagal mengubah asisten"
        : "Gagal menambahkan asisten";
      toast.error(getApiErrorMessage(error, errorMessage));
    }
  };

  useEffect(() => {
    if (StatusForm && IdAssistant) {
      findAssistantData(IdAssistant)
        .then((response) => {
          if (response?.data) {
            const d = response.data;
            setFormDataEdit({
              id: d.id,
              name: d.name,
              identity_code: d.identity_code,
              email: d.email,
              phone: d.phone ?? "",
              password: d.password,
              is_active: d.is_active,
            });
          } else {
            toast.error("Data asisten tidak ditemukan");
          }
        })
        .catch((error) => {
          toast.error(getApiErrorMessage(error, "Gagal memuat detail asisten"));
        });
    }
  }, [StatusForm, IdAssistant]);

  const isActive = StatusForm ? formDataEdit?.is_active : formData.is_active;

  const setActive = (val: boolean) => {
    if (StatusForm) {
      setFormDataEdit((prev) => ({ ...prev, is_active: val }));
    } else {
      setFormData((prev) => ({ ...prev, is_active: val }));
    }
  };

  return (
    <>
      <form className="max-full" onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="font-medium text-[#1E3A8A] text-base">Data Asisten</p>
              <p className="text-sm text-gray-400 mt-0.5">
                {StatusForm === "edit"
                  ? "Perbarui informasi akun asisten"
                  : "Isi informasi lengkap untuk akun asisten baru"}
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#EEF2FB] text-[#1E3A8A] border border-blue-200 font-medium whitespace-nowrap">
              {StatusForm === "edit" ? "Edit Data" : "Tambah Data"}
            </span>
          </div>

          {/* Section: Informasi */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Informasi</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Nama lengkap <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="Contoh: Budi Santoso"
                value={StatusForm ? formDataEdit?.name || "" : formData.name}
                onChange={handleChange}
                required
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                NIM <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-[#185FA5] transition-all">
                <input
                  type="text"
                  name="identity_code"
                  placeholder="A11.2021.12345"
                  value={
                    StatusForm
                      ? stripAssistantPrefix(formDataEdit?.identity_code || "")
                      : formData.identity_code
                  }
                  onChange={handleChange}
                  required
                  className="flex-1 px-3 py-2 text-sm focus:outline-none bg-white"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="email"
                placeholder="email@example.com"
                value={StatusForm ? formDataEdit?.email || "" : formData.email}
                onChange={handleChange}
                required
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="assistant-phone" className="text-sm font-medium text-gray-700">
                Nomor Telepon <span className="text-xs font-normal text-gray-500">(opsional)</span>
              </label>
              <input
                id="assistant-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="081234567890"
                value={(StatusForm ? formDataEdit?.phone : formData.phone) ?? ""}
                onChange={handleChange}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
            </div>
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Autentikasi */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Autentikasi</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Password{" "}
                {!StatusForm && <span className="text-red-500">*</span>}
                {StatusForm && (
                  <span className="text-xs font-normal text-gray-400 ml-1">
                    (kosongkan jika tidak diubah)
                  </span>
                )}
              </label>
              <input
                type="password"
                name="password"
                placeholder="Min. 8 karakter"
                value={StatusForm ? formDataEdit?.password || "" : formData.password}
                onChange={handleChange}
                required={!StatusForm}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
              {!isPasswordValid && (
                <p className="text-xs text-red-600">Password minimal 8 karakter</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Konfirmasi password{" "}
                {!StatusForm && <span className="text-red-500">*</span>}
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Ulangi password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setPasswordMatch(
                    StatusForm
                      ? e.target.value === formDataEdit?.password
                      : e.target.value === formData.password
                  );
                }}
                required={!StatusForm}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#185FA5] transition-all"
              />
              {confirmPassword && (
                <p className={`text-xs ${passwordMatch ? "text-green-600" : "text-red-600"}`}>
                  {passwordMatch ? "Password sesuai" : "Konfirmasi password tidak sesuai"}
                </p>
              )}
            </div>
          </div>

          <hr className="border-gray-100 mb-5" />

          {/* Section: Status */}
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="15px" viewBox="0 0 24 24" width="15px" className="fill-gray-400">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M17 7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h10c2.76 0 5-2.24 5-5s-2.24-5-5-5zm0 8c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z" />
            </svg>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Status akun</span>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setActive(true)}
              className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                isActive === true
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                isActive === true ? "border-green-500" : "border-gray-300"
              }`}>
                {isActive === true && (
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                )}
              </div>
              <div>
                <p className={`text-sm font-medium ${isActive === true ? "text-green-700" : "text-gray-700"}`}>
                  Aktif
                </p>
                <p className="text-xs text-gray-400">Asisten dapat login dan mengakses sistem</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActive(false)}
              className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                isActive === false
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                isActive === false ? "border-red-400" : "border-gray-300"
              }`}>
                {isActive === false && (
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                )}
              </div>
              <div>
                <p className={`text-sm font-medium ${isActive === false ? "text-red-600" : "text-gray-700"}`}>
                  Tidak aktif
                </p>
                <p className="text-xs text-gray-400">Akun dinonaktifkan sementara</p>
              </div>
            </button>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              type="button"
              onClick={() => window.location.href = "./"}
              className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-gray-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (Boolean(StatusForm) && !isEditReady)}
              className="px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-blue-800 transition-all flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" className="fill-white">
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              {isSubmitting ? "Menyimpan…" : StatusForm === "edit" ? "Simpan perubahan" : "Tambah asisten"}
            </button>
          </div>
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardTambahPenggunaAdminPage;
