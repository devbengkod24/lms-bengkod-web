"use client";

import React, { useState } from "react";
import { JobPosting, JobApplication } from "./jobsData";

interface ApplyJobModalProps {
  open: boolean;
  onClose: () => void;
  job: JobPosting | null;
  onSuccess: (app: JobApplication) => void;
  defaultProfile: {
    name: string;
    email: string;
    phone: string;
    location: string;
    github?: string;
    linkedin?: string;
  };
}

export default function ApplyJobModal({
  open,
  onClose,
  job,
  onSuccess,
  defaultProfile,
}: ApplyJobModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form states
  const [name, setName] = useState(defaultProfile.name);
  const [email, setEmail] = useState(defaultProfile.email);
  const [phone, setPhone] = useState(defaultProfile.phone);
  const [location, setLocation] = useState(defaultProfile.location);

  const [selectedCv, setSelectedCv] = useState<string>("CV_Aisha_Dwi_Rahmawati_2026.pdf");
  const [customCvName, setCustomCvName] = useState<string>("");

  const [portfolioUrl, setPortfolioUrl] = useState(defaultProfile.github || "https://github.com/aishaadr");
  const [linkedinUrl, setLinkedinUrl] = useState(defaultProfile.linkedin || "https://linkedin.com/in/aisharah");
  const [coverNote, setCoverNote] = useState("");
  const [consentCheck, setConsentCheck] = useState(true);

  if (!open || !job) return null;

  const handleNextStep = () => {
    if (step < 4) setStep((s) => (s + 1) as any);
  };

  const handlePrevStep = () => {
    if (step > 1) setStep((s) => (s - 1) as any);
  };

  const handleSubmit = () => {
    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      companyLogo: job.companyLogo,
      applicantName: name,
      applicantEmail: email,
      applicantPhone: phone,
      applicantLocation: location,
      resumeFileName: customCvName || selectedCv,
      portfolioUrl: portfolioUrl || undefined,
      linkedinUrl: linkedinUrl || undefined,
      coverNote: coverNote || undefined,
      status: "Lamaran Terkirim",
      appliedAt: "Baru saja",
    };

    onSuccess(newApp);
    setStep(1);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{ width: "90vw", maxWidth: "1024px" }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <img
              src={job.companyLogo}
              alt={job.company}
              className="w-11 h-11 rounded-xl object-cover border border-gray-200"
            />
            <div>
              <h3 className="text-[20px] font-medium text-gray-900 tracking-tight leading-tight">
                Lamar ke {job.company}
              </h3>
              <p className="text-[14px] text-gray-500 truncate max-w-[340px] mt-0.5">
                {job.title} • {job.location}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Progress Bar (Step Indicator) */}
        <div className="px-6 pt-3 pb-2 bg-gray-50/60 border-b border-gray-100">
          <div className="flex items-center justify-between text-[14px] font-medium text-gray-500 mb-1.5">
            <span className={step >= 1 ? "text-[#1E3A8A]" : ""}>1. Kontak</span>
            <span className={step >= 2 ? "text-[#1E3A8A]" : ""}>2. Resume / CV</span>
            <span className={step >= 3 ? "text-[#1E3A8A]" : ""}>3. Portofolio</span>
            <span className={step >= 4 ? "text-[#1E3A8A]" : ""}>4. Tinjau</span>
          </div>
          <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1E3A8A] h-full transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Body Content by Step */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-[15px]">
          {/* STEP 1: INFO KONTAK */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[15px] font-medium text-gray-900">Informasi Kontak Anda</h4>
                <p className="text-[14px] text-gray-500 mt-0.5">
                  Recruiter dari {job.company} akan menghubungi Anda melalui kontak di bawah ini.
                </p>
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Nama Lengkap *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Alamat Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Nomor WhatsApp / HP *</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Domisili / Kota Saat Ini *</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                  required
                />
              </div>

              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 flex items-start gap-2.5 text-[14px] text-blue-900">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="flex-shrink-0 mt-0.5 text-[#1E3A8A]">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                  <line x1="12" y1="16" x2="12" y2="12" stroke="currentColor" strokeWidth="2" />
                  <line x1="12" y1="8" x2="12.01" y2="8" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span>Data di atas disinkronkan otomatis dari profil resmi Alumni Bengkel Koding Anda.</span>
              </div>
            </div>
          )}

          {/* STEP 2: RESUME / CV */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[15px] font-medium text-gray-900">Pilih Resume / CV</h4>
                <p className="text-[14px] text-gray-500 mt-0.5">
                  Lampirkan dokumen resume terbaru Anda untuk posisi {job.title}.
                </p>
              </div>

              {/* Opsi CV Bawaan Profil */}
              <div
                onClick={() => {
                  setSelectedCv("CV_Aisha_Dwi_Rahmawati_2026.pdf");
                  setCustomCvName("");
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  !customCvName && selectedCv === "CV_Aisha_Dwi_Rahmawati_2026.pdf"
                    ? "border-[#1E3A8A] bg-blue-50/50 ring-2 ring-[#1E3A8A]/10"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1E3A8A] flex items-center justify-center font-medium text-[12px] border border-blue-200">
                    PDF
                  </div>
                  <div>
                    <p className="text-[15px] font-medium text-gray-900">CV_Aisha_Dwi_Rahmawati_2026.pdf</p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="cvOption"
                  checked={!customCvName}
                  onChange={() => {}}
                  className="w-4 h-4 text-[#1E3A8A]"
                />
              </div>

              {/* Unggah CV Baru */}
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-blue-300 transition-colors">
                <input
                  type="file"
                  id="file-cv-upload"
                  accept=".pdf,.docx,.doc"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setCustomCvName(file.name);
                    }
                  }}
                />
                <label htmlFor="file-cv-upload" className="cursor-pointer block">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1E3A8A] flex items-center justify-center mx-auto mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-[15px] font-medium text-gray-800">
                    {customCvName ? customCvName : "Unggah CV Baru dari Komputer"}
                  </p>
                  <p className="text-[14px] text-gray-400 mt-0.5">Format didukung: PDF, DOCX (Maksimal 5 MB)</p>
                </label>
              </div>
            </div>
          )}

          {/* STEP 3: PORTOFOLIO & CATATAN PENGANTAR */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[15px] font-medium text-gray-900">Tautan Portofolio &amp; Pengantar</h4>
                <p className="text-[14px] text-gray-500 mt-0.5">
                  Berikan bukti pencapaian riset, proyek capstone, atau link akun profesional Anda.
                </p>
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Tautan GitHub / Portofolio Web</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">Tautan Profil LinkedIn</label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">
                  Surat Pengantar Singkat / Cover Note (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Ceritakan secara ringkas mengapa Anda antusias melamar posisi ini..."
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 text-gray-900 resize-none leading-relaxed shadow-xs"
                />
              </div>
            </div>
          )}

          {/* STEP 4: TINJAU & KONFIRMASI */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[15px] font-medium text-gray-900">Tinjau Lamaran Anda</h4>
                <p className="text-[15px] text-gray-500 mt-0.5">
                  Pastikan semua data sudah benar sebelum mengirimkan ke tim rekrutmen {job.company}.
                </p>
              </div>

              <div className="bg-gray-50/70 rounded-xl p-4 border border-gray-200 space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-700">Posisi Lowongan:</span>
                  <span className="text-gray-700">{job.title}</span>
                </div>
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-700">Nama Pelamar:</span>
                  <span className="text-gray-700">{name}</span>
                </div>
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-700">Email &amp; HP:</span>
                  <span className="text-gray-700 text-right">{email} • {phone}</span>
                </div>
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-700">File Resume Terpilih:</span>
                  <span className="text-[#1E3A8A] flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-[#1E3A8A] flex-shrink-0">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{customCvName || selectedCv}</span>
                  </span>
                </div>
                {portfolioUrl && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Tautan Portofolio:</span>
                    <span className="text-gray-700 truncate max-w-[240px]">{portfolioUrl}</span>
                  </div>
                )}
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-200 bg-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consentCheck}
                  onChange={(e) => setConsentCheck(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-[#1E3A8A] rounded"
                />
                <span className="text-[14px] text-gray-700 leading-snug">
                  Saya mengonfirmasi bahwa data yang diberikan adalah benar dan mengizinkan tim rekrutmen <strong>{job.company}</strong> untuk melihat profil portofolio serta riwayat proyek saya.
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold text-[14px] rounded-full transition-colors cursor-pointer"
            >
              Kembali
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 font-semibold text-[14px] rounded-full transition-colors cursor-pointer"
            >
              Batal
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-semibold text-[14px] rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Lanjutkan
            </button>
          ) : (
            <button
              type="button"
              id="btn-submit-job-application"
              disabled={!consentCheck}
              onClick={handleSubmit}
              className={`px-6 py-2.5 text-white font-semibold text-[14px] rounded-full shadow-sm transition-colors cursor-pointer flex items-center gap-2 ${
                consentCheck
                  ? "bg-[#1E3A8A] hover:bg-[#1D4ED8]"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Kirim Lamaran Sekarang</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
