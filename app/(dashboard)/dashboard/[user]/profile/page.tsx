"use client";
import React, { useEffect, useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Modal from "@/app/component/general/Modal";
import { getProfile } from "@/app/api/general";
import Button from "@/app/component/general/Button";
import Input from "@/app/component/general/Input";
import Avatar from "@/app/component/general/Avatar";
import { putProfile } from "@/app/api/auth";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const ProfilePage = () => {
  const [isLoading, setIsLoading] = useState(true);

  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = () => {
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const responseProfile = await getProfile();
      setProfile(responseProfile.data);

      setIsLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    // Validate passwords match in real-time
    if (newPassword !== "" && retypePassword !== "") {
      setPasswordMatch(newPassword === retypePassword);
    } else {
      setPasswordMatch(true); // Reset validation when builder_fields are empty
    }

    // Validate password length (at least 8 characters)
    if (newPassword !== "") {
      setPasswordValid(newPassword.length >= 8);
    } else {
      setPasswordValid(true);
    }
  }, [newPassword, retypePassword]);

  const handlePutStudentProfile = async () => {
    if (!oldPassword || !newPassword || !retypePassword) {
      toast.error("Semua kolom harus diisi!");
      return;
    }

    if (!passwordValid) {
      toast.error("Password baru harus terdiri dari minimal 8 karakter!");
      return;
    }

    if (!passwordMatch) {
      toast.error("Password Tidak Sama!");
      return;
    }

    try {
      const response = await putProfile(oldPassword, newPassword, retypePassword);

      toast.success(getApiSuccessMessage(response, "Berhasil memperbarui profil"));

      // Reset form builder_fields after successful update
      setOldPassword("");
      setNewPassword("");
      setRetypePassword("");

      handleCloseModal();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal memperbarui profil"));
    }
  };

  if (isLoading) return <div>Loading...</div>;

  console.log(profile);

  const roleLabel: Record<string, string> = {
    student: "Mahasiswa",
    dosen: "Dosen",
    lecture: "Dosen",
    asisten: "Asisten",
    assistant: "Asisten",
    admin: "Admin",
    superadmin: "Super Admin",
  };

  const infoCards = [
    {
      label: "Identity Code",
      value: profile.identity_code || "-",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h10M7 13h6" />
        </svg>
      ),
      accent: "from-blue-500 to-blue-600",
      bgAccent: "bg-blue-50",
      textAccent: "text-blue-600",
    },
    {
      label: "Email",
      value: profile.email || "-",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      ),
      accent: "from-indigo-500 to-indigo-600",
      bgAccent: "bg-indigo-50",
      textAccent: "text-indigo-600",
    },
  ];

  return (
    <>
      <div className="max-w-screen-xl mx-auto space-y-6">
        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary1 via-primary2 to-primary3 shadow-lg shadow-primary2/20">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          </div>
          <div className="relative p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-5">
            <div className="relative">
              <div className="absolute inset-0 bg-white/30 rounded-full blur-xl" />
              <div className="relative">
                <Avatar
                  src={profile.image}
                  name={profile.name}
                  alt="Image Profile"
                  size="w-24 h-24 md:w-28 md:h-28"
                  textSize="text-3xl"
                  className="border-4 border-white shadow-xl"
                />
              </div>
            </div>
            <div className="flex-1 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-sm rounded-full border border-white/20">
                  {roleLabel[profile.role] || profile.role}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold leading-tight">
                {profile.name}
              </h1>
              <p className="mt-1 text-sm text-white/80">{profile.email}</p>
            </div>
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {infoCards.map((card) => (
            <div
              key={card.label}
              className="group relative overflow-hidden rounded-2xl bg-white border border-neutral4/60 p-5 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.accent}`}
              />
              <div className="flex items-start justify-between">
                <div className={`${card.bgAccent} ${card.textAccent} w-11 h-11 rounded-xl flex items-center justify-center`}>
                  {card.icon}
                </div>
              </div>
              <p className="mt-4 text-xs font-medium text-neutral3 uppercase tracking-wider">
                {card.label}
              </p>
              <p className="mt-1 text-base md:text-lg font-semibold text-neutral1 break-words">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Password Change Card */}
        <div className="rounded-2xl bg-white border border-neutral4/60 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-neutral4/60 flex items-center gap-3 bg-gradient-to-r from-neutral5 to-white">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary2 to-primary3 flex items-center justify-center text-white shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div>
              <h2 className="text-base md:text-lg font-semibold text-neutral1">
                Keamanan Akun
              </h2>
              <p className="text-xs text-neutral3">
                Perbarui password untuk menjaga akun Anda tetap aman
              </p>
            </div>
          </div>
          <div className="p-6">
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-1">
                <Input
                  label="Password Lama"
                  type="password"
                  name="old_password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>
              <div className="md:col-span-1 hidden md:block" />
              <div className="md:col-span-1">
                <Input
                  label="Password Baru"
                  type="password"
                  name="new_password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                {!passwordValid && (
                  <p className="text-red-500 text-xs mt-1">
                    Password baru harus terdiri dari minimal 8 karakter.
                  </p>
                )}
              </div>
              <div className="md:col-span-1">
                <Input
                  label="Konfirmasi Password Baru"
                  type="password"
                  name="retype_password"
                  value={retypePassword}
                  onChange={(e) => setRetypePassword(e.target.value)}
                  required
                />
                {!passwordMatch && (
                  <p className="text-red-500 text-xs mt-1">
                    Password baru dan konfirmasi password tidak sama.
                  </p>
                )}
              </div>
              <div className="md:col-span-2 flex justify-end pt-2">
                <Button
                  type="button"
                  text="Ganti Password"
                  onClick={handleOpenModal}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
      <Modal
        title="Konfirmasi Ganti Password"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <p className="text-xs lg:text-sm text-neutral2 mb-4">
            Anda yakin ingin mengubah password?
          </p>
          <div className="flex gap-2">
            <Button
              text="Tidak"
              className="w-full"
              theme="tertiary"
              onClick={handleCloseModal}
            />
            <Button
              text="Ya"
              className="w-full"
              onClick={handlePutStudentProfile}
            />
          </div>
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default ProfilePage;
