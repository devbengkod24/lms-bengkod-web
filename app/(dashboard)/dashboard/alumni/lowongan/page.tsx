"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ApplyJobModal from "../_components/ApplyJobModal";
import { ALUMNI_DIRECTORY } from "../_components/alumniDirectory";
import {
  type JobPosting,
  type JobApplication,
  INITIAL_JOBS,
  loadSavedJobs,
  saveSavedJobs,
  loadJobApplications,
  saveJobApplications,
} from "../_components/jobsData";

export default function AlumniJobsPage() {
  const currentAlumni = ALUMNI_DIRECTORY[0];
  const [profile, setProfile] = useState({
    name: currentAlumni.name,
    email: currentAlumni.email || "aisha.rahma@alumni.dinus.ac.id",
    phone: "+62 812-3456-7890",
    location: currentAlumni.location,
    headline: currentAlumni.headline,
    github: currentAlumni.github,
    linkedin: currentAlumni.linkedin,
    skills: ["Python", "Machine Learning", "Data Science", "SQL", "Next.js", "TypeScript", "React"],
  });

  // State Tabs: "explore" (Jelajahi), "saved" (Tersimpan), "applied" (Lamaran Saya)
  const [activeTab, setActiveTab] = useState<"explore" | "saved" | "applied">("explore");

  // Lowongan terpilih untuk panel detail kanan
  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOBS);
  const [selectedJobId, setSelectedJobId] = useState<string>(INITIAL_JOBS[0].id);

  // Filter & Search states
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [filterWorkModel, setFilterWorkModel] = useState<string>("Semua");
  const [filterEmpType, setFilterEmpType] = useState<string>("Semua");
  const [filterExpLevel, setFilterExpLevel] = useState<string>("Semua");

  // Saved Jobs & Applications tracking
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);

  // Modal Lamar
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);

  // Toast
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Load saved data on client mount
  useEffect(() => {
    setSavedJobIds(loadSavedJobs());
    setApplications(loadJobApplications());

    try {
      const savedProf = localStorage.getItem("bengkod_alumni_profile");
      if (savedProf) {
        const parsed = JSON.parse(savedProf);
        setProfile((prev) => ({
          ...prev,
          name: parsed.name || prev.name,
          headline: parsed.headline || prev.headline,
          location: parsed.location || prev.location,
          email: parsed.email || prev.email,
        }));
      }
    } catch {}
  }, []);

  // Filtered Jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Filter tab tersimpan
      if (activeTab === "saved" && !savedJobIds.includes(job.id)) {
        return false;
      }

      // Filter keyword
      if (searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase();
        const matchTitle = job.title.toLowerCase().includes(q);
        const matchCompany = job.company.toLowerCase().includes(q);
        const matchSkills = job.skillsRequired.some((s) => s.toLowerCase().includes(q));
        if (!matchTitle && !matchCompany && !matchSkills) return false;
      }

      // Filter location
      if (searchLocation.trim()) {
        const loc = searchLocation.toLowerCase();
        const matchLoc = job.location.toLowerCase().includes(loc);
        const matchModel = job.workModel.toLowerCase().includes(loc);
        if (!matchLoc && !matchModel) return false;
      }

      // Filter model kerja
      if (filterWorkModel !== "Semua") {
        if (!job.workModel.toLowerCase().includes(filterWorkModel.toLowerCase())) return false;
      }

      // Filter tipe pekerjaan
      if (filterEmpType !== "Semua") {
        if (!job.employmentType.toLowerCase().includes(filterEmpType.toLowerCase())) return false;
      }

      // Filter level pengalaman
      if (filterExpLevel !== "Semua") {
        if (!job.experienceLevel.toLowerCase().includes(filterExpLevel.toLowerCase())) return false;
      }

      return true;
    });
  }, [
    jobs,
    activeTab,
    savedJobIds,
    searchKeyword,
    searchLocation,
    filterWorkModel,
    filterEmpType,
    filterExpLevel,
  ]);

  // Selected Job Object
  const selectedJob = useMemo(() => {
    return jobs.find((j) => j.id === selectedJobId) || filteredJobs[0] || jobs[0];
  }, [jobs, selectedJobId, filteredJobs]);

  // Status lamaran untuk job yang sedang dipilih
  const applicationForSelectedJob = useMemo(() => {
    return applications.find((a) => a.jobId === selectedJob?.id);
  }, [applications, selectedJob]);

  // Toggle Bookmark
  const handleToggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated: string[];
    if (savedJobIds.includes(id)) {
      updated = savedJobIds.filter((itemId) => itemId !== id);
      setToast("Lowongan dihapus dari daftar tersimpan");
    } else {
      updated = [...savedJobIds, id];
      setToast("Lowongan disimpan ke daftar tersimpan");
    }
    setSavedJobIds(updated);
    saveSavedJobs(updated);
  };

  // Open Apply Modal
  const handleOpenApply = (jobToApply: JobPosting) => {
    setApplyingJob(jobToApply);
    setApplyModalOpen(true);
  };

  // Submit Application Success
  const handleApplySuccess = (newApp: JobApplication) => {
    const updated = [newApp, ...applications];
    setApplications(updated);
    saveJobApplications(updated);
    setApplyModalOpen(false);
    setToast(`Lamaran berhasil dikirim ke ${newApp.company}!`);
  };

  // Checkbox selection in applied list
  const handleToggleSelectAll = () => {
    if (selectedAppIds.length === applications.length) {
      setSelectedAppIds([]);
    } else {
      setSelectedAppIds(applications.map((a) => a.id));
    }
  };

  const handleToggleSelectApp = (id: string) => {
    setSelectedAppIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    setApplications((prev) => prev.filter((a) => !selectedAppIds.includes(a.id)));
    setSelectedAppIds([]);
    setToast(`${selectedAppIds.length} lamaran berhasil dihapus.`);
  };

  return (
    <div className="w-full flex flex-col gap-6 py-2">
      {/* Toast Notifikasi */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[90] bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-[14px]">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span>{toast}</span>
        </div>
      )}

      {/* ============================================================
          HEADER & NAVIGASI TABS
      ============================================================ */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold text-gray-900 tracking-tight">
              Lowongan Kerja &amp; Karir Alumni
            </h1>
            <p className="text-[15px] text-gray-500 mt-1 font-normal">
              Peluang karir terverifikasi dari ekosistem mitra startup teknologi dan korporasi terkemuka.
            </p>
          </div>

          {/* Tab Navigasi Simpel ala Profile & Dashboard */}
          <div className="flex items-center bg-gray-100 p-1 rounded-full w-fit">
            <button
              onClick={() => setActiveTab("explore")}
              className={`px-5 py-2.5 rounded-full text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "explore"
                  ? "bg-white text-[#1E3A8A] shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Jelajahi
            </button>

            <button
              onClick={() => setActiveTab("saved")}
              className={`px-5 py-2.5 rounded-full text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "saved"
                  ? "bg-white text-[#1E3A8A] shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Tersimpan
            </button>

            <button
              onClick={() => setActiveTab("applied")}
              className={`px-5 py-2.5 rounded-full text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "applied"
                  ? "bg-white text-[#1E3A8A] shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Lamaran Saya
            </button>
          </div>
        </div>

        {/* ============================================================
            BAR PENCARIAN & FILTER KATA KUNCI (HANYA MUNCUL DI EXPLORE/SAVED)
            BARIS 1 & 2 SEJAJAR PERSIS DALAM 12-KOLOM DENGAN KONTROL OVAL
        ============================================================ */}
        {activeTab !== "applied" && (
          <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
            {/* ── BARIS 1: PENCARIAN & RESET FILTER ── */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Input Kata Kunci (Col 1-6) */}
              <div className="md:col-span-6 relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                >
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                </svg>
                <input
                  type="text"
                  placeholder="Cari posisi pekerjaan, keahlian (Python, Next.js), atau perusahaan..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 transition-colors shadow-2xs"
                />
              </div>

              {/* Input Lokasi (Col 7-10) */}
              <div className="md:col-span-4 relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                  type="text"
                  placeholder="Kota (Semarang, Jakarta) atau 'Remote'..."
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 transition-colors shadow-2xs"
                />
              </div>

              {/* Reset Filter Button (Col 11-12) */}
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchKeyword("");
                    setSearchLocation("");
                    setFilterWorkModel("Semua");
                    setFilterEmpType("Semua");
                    setFilterExpLevel("Semua");
                  }}
                  className="w-full py-2.5 px-4 border border-gray-200 hover:border-gray-300 rounded-full text-[14px] font-semibold text-gray-600 hover:text-[#1E3A8A] bg-white transition-colors cursor-pointer text-center shadow-2xs"
                >
                  Reset Filter
                </button>
              </div>
            </div>

            {/* ── BARIS 2: FILTER DROPDOWN (3 KOLOM SEIMBANG) ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              {/* Filter Model Kerja */}
              <div>
                <select
                  value={filterWorkModel}
                  onChange={(e) => setFilterWorkModel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full border border-gray-200 bg-white text-[15px] text-gray-700 hover:border-gray-300 focus:outline-none focus:border-[#1E3A8A] cursor-pointer shadow-2xs"
                >
                  <option value="Semua">Model Kerja: Semua</option>
                  <option value="Remote">Jarak Jauh (Remote)</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">Di Kantor (On-site)</option>
                </select>
              </div>

              {/* Filter Tipe Pekerjaan */}
              <div>
                <select
                  value={filterEmpType}
                  onChange={(e) => setFilterEmpType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full border border-gray-200 bg-white text-[15px] text-gray-700 hover:border-gray-300 focus:outline-none focus:border-[#1E3A8A] cursor-pointer shadow-2xs"
                >
                  <option value="Semua">Tipe: Semua</option>
                  <option value="Full-time">Penuh Waktu (Full-time)</option>
                  <option value="Internship">Magang (Internship)</option>
                  <option value="Contract">Kontrak</option>
                </select>
              </div>

              {/* Filter Pengalaman */}
              <div>
                <select
                  value={filterExpLevel}
                  onChange={(e) => setFilterExpLevel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full border border-gray-200 bg-white text-[15px] text-gray-700 hover:border-gray-300 focus:outline-none focus:border-[#1E3A8A] cursor-pointer shadow-2xs"
                >
                  <option value="Semua">Pengalaman: Semua</option>
                  <option value="Fresh Graduate">Fresh Graduate</option>
                  <option value="Junior">Junior (0-2 thn)</option>
                  <option value="Mid-Level">Mid-Level (2-4 thn)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          KONTEN TAB: "LAMARAN SAYA" (APPLICATION TRACKER)
      ============================================================ */}
      {activeTab === "applied" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
          {applications.length === 0 ? (
            <div className="text-center py-16 text-gray-400 space-y-3">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1E3A8A] flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-[17px] font-semibold text-gray-900">Belum Ada Lamaran yang Dikirim</p>
              <p className="text-[15px] text-gray-500 max-w-md mx-auto">
                Eksplorasi lowongan kerja dari mitra Bengkel Koding dan kirimkan lamaran Anda!
              </p>
            </div>
          ) : (
            <div>
              {/* Delete action bar — hanya muncul jika ada item dipilih */}
              {selectedAppIds.length > 0 && (
                <div className="flex items-center justify-between px-6 py-3 bg-blue-50 border-b border-blue-100">
                  <span className="text-[14px] font-medium text-[#1E3A8A]">
                    {selectedAppIds.length} lamaran dipilih
                  </span>
                  <button
                    onClick={handleDeleteSelected}
                    className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1E3A8A] hover:bg-blue-900 text-white text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                    Hapus
                  </button>
                </div>
              )}

              {/* Header Kolom: Checkbox + "Pekerjaan" */}
              <div className="flex items-center gap-5 px-6 py-3.5 border-b border-gray-100 bg-gray-50/70">
                <input
                  type="checkbox"
                  checked={selectedAppIds.length === applications.length && applications.length > 0}
                  onChange={handleToggleSelectAll}
                  className="w-4.5 h-4.5 rounded-[4px] border-2 border-gray-400 text-[#1E3A8A] focus:ring-0 cursor-pointer"
                  aria-label="Pilih semua pekerjaan"
                />
                <span className="font-semibold text-[13px] text-gray-500 uppercase tracking-wide">Pekerjaan</span>
              </div>

              {/* Rows List */}
              <div className="divide-y divide-gray-100">
                {applications.map((app) => {
                  const isChecked = selectedAppIds.includes(app.id);
                  return (
                    <div
                      key={app.id}
                      onClick={() => {
                        setSelectedJobId(app.jobId);
                        setActiveTab("explore");
                      }}
                      className={`flex items-center gap-5 px-6 py-5 hover:bg-blue-50/30 transition-colors cursor-pointer ${
                        isChecked ? "bg-blue-50/50" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleToggleSelectApp(app.id);
                        }}
                        className="w-4.5 h-4.5 flex-shrink-0 rounded-[4px] border-2 border-gray-300 text-[#1E3A8A] focus:ring-0 cursor-pointer"
                        aria-label={`Pilih ${app.jobTitle}`}
                      />

                      {/* Logo */}
                      <img
                        src={app.companyLogo}
                        alt={app.company}
                        className="w-11 h-11 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                      />

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-[15px] font-semibold text-gray-900 hover:text-[#1E3A8A] transition-colors leading-snug truncate">
                            {app.jobTitle}
                          </h3>
                        </div>
                        <p className="text-[14px] text-gray-600 mt-0.5 truncate">
                          {app.company} · {app.applicantLocation}
                        </p>
                        <p className="text-[13px] text-gray-400 mt-0.5">
                          Dilamar {app.appliedAt}
                        </p>
                      </div>

                      {/* Status badge */}
                      <div className="flex-shrink-0">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[13px] font-medium ${
                            app.status === "Diterima"
                              ? "bg-green-50 text-green-700"
                              : app.status === "Ditolak"
                              ? "bg-red-50 text-red-600"
                              : app.status === "Proses Interview"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          KONTEN UTAMA: LINKEDIN SPLIT SCREEN 2-COLUMN (EXPLORE & SAVED)
      ============================================================ */}
      {activeTab !== "applied" && (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* ── KOLOM KIRI: DAFTAR KARTU LOWONGAN (FEED) ─────────────── */}
          <div className="w-full lg:w-[410px] xl:w-[440px] flex-shrink-0 flex flex-col gap-3.5">
            <div className="flex items-center justify-between px-1 text-[14px] font-medium text-gray-500">
              <span>Menampilkan {filteredJobs.length} lowongan</span>
              <span className="text-[13px] text-gray-400">Diurutkan: Paling Relevan</span>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400 shadow-xs">
                <p className="text-[15px] font-semibold text-gray-700">Tidak ada lowongan yang cocok</p>
                <p className="text-[14px] text-gray-400 mt-1">Coba sesuaikan kata kunci atau bersihkan filter pencarian.</p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[840px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-200 [&::-webkit-scrollbar-thumb]:rounded-full">
                {filteredJobs.map((job) => {
                  const isSelected = selectedJob?.id === job.id;
                  const isSaved = savedJobIds.includes(job.id);
                  const isApplied = applications.some((a) => a.jobId === job.id);
                  const cleanLocation = job.location.replace(/\s*\(.*?\)\s*/g, "").trim();

                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJobId(job.id)}
                      className={`p-5 rounded-xl border transition-all cursor-pointer relative bg-white ${
                        isSelected
                          ? "border-[#1E3A8A] ring-2 ring-[#1E3A8A]/15 shadow-sm"
                          : "border-gray-200/90 hover:border-gray-300 hover:shadow-xs"
                      }`}
                    >
                      {/* Atas: Logo, Info Utama, Bookmark */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <img
                            src={job.companyLogo}
                            alt={job.company}
                            className="w-11 h-11 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="text-[15px] font-semibold text-gray-900 leading-snug hover:text-[#1E3A8A] transition-colors line-clamp-1">
                              {job.title}
                            </h3>
                            <p className="text-[14px] font-normal text-[#1E3A8A] line-clamp-1 mt-0.5">
                              {job.company}
                            </p>
                            <p className="text-[13px] text-gray-400 line-clamp-1 mt-0.5">
                              {cleanLocation}
                            </p>
                            <p className="text-[13px] text-gray-400 mt-0.5">
                              {job.datePosted}
                            </p>
                          </div>
                        </div>

                        {/* Tombol Bookmark */}
                        <button
                          type="button"
                          onClick={(e) => handleToggleBookmark(job.id, e)}
                          title={isSaved ? "Hapus dari tersimpan" : "Simpan lowongan"}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                            isSaved
                              ? "text-[#1E3A8A] bg-blue-50"
                              : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"}>
                            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </div>


                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── KOLOM KANAN: RINCIAN LENGKAP LOWONGAN (DETAIL VIEW) ──── */}
          <div className="flex-1 min-w-0 bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7 sticky top-4 max-h-[860px] overflow-y-auto space-y-6 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-gray-200 [&::-webkit-scrollbar-thumb]:rounded-full">
            {selectedJob ? (
              <>
                {/* Header Card Detail */}
                <div className="border-b border-gray-100 pb-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={selectedJob.companyLogo}
                        alt={selectedJob.company}
                        className="w-14 h-14 rounded-xl object-cover border border-gray-200 shadow-xs flex-shrink-0"
                      />
                      <div>
                        <h2 className="text-[20px] font-bold text-gray-900 tracking-tight leading-tight">
                          {selectedJob.title}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={selectedJob.companyWebsite}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[15px] font-semibold text-[#1E3A8A] hover:underline"
                          >
                            {selectedJob.company}
                          </a>
                        </div>
                        <p className="text-[14px] text-gray-700 mt-1">
                          {selectedJob.location} • {selectedJob.workModel} • Diposting {selectedJob.datePosted} • {selectedJob.applicantsCount} pelamar
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tombol Aksi Utama (Lamar Sekarang & Simpan) */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {applicationForSelectedJob ? (
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200 text-[15px] font-semibold">
                        <span>Lamaran Terkirim ({applicationForSelectedJob.status})</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        id="btn-apply-job"
                        onClick={() => handleOpenApply(selectedJob)}
                        className="px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-semibold text-[15px] rounded-full shadow-sm transition-colors cursor-pointer"
                      >
                        Lamar Sekarang
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(selectedJob.id)}
                      className={`px-5 py-2.5 rounded-full text-[15px] font-semibold border transition-colors cursor-pointer ${
                        savedJobIds.includes(selectedJob.id)
                          ? "border-[#1E3A8A] text-[#1E3A8A] bg-blue-50/60"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {savedJobIds.includes(selectedJob.id) ? "Tersimpan" : "Simpan"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined") {
                          navigator.clipboard.writeText(window.location.href);
                          setToast("Tautan lowongan berhasil disalin ke clipboard!");
                        }
                      }}
                      className="p-2.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer border border-gray-200"
                      title="Salin tautan lowongan"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="2" />
                        <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                        <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="2" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke="currentColor" strokeWidth="2" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </button>
                  </div>

                  {/* Informasi Ringkas Posisi (Tersusun ke Bawah Secara Rapi) */}
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-[15px]">
                    <div className="flex items-center">
                      <span className="text-gray-700 w-36 flex-shrink-0">Tipe Pekerjaan</span>
                      <span className="text-gray-700 mr-2">:</span>
                      <span className="text-gray-700">{selectedJob.employmentType.split(" (")[0]}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-700 w-36 flex-shrink-0">Pengalaman</span>
                      <span className="text-gray-700 mr-2">:</span>
                      <span className="text-gray-700">{selectedJob.experienceLevel}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-700 w-36 flex-shrink-0">Estimasi Gaji</span>
                      <span className="text-gray-700 mr-2">:</span>
                      <span className="text-gray-700">{selectedJob.salaryRange.split(" /")[0]}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-700 w-36 flex-shrink-0">Skala Perusahaan</span>
                      <span className="text-gray-700 mr-2">:</span>
                      <span className="text-gray-700">{selectedJob.companySize}</span>
                    </div>
                  </div>
                </div>

                {/* ── KEAHLIAN YANG DIBUTUHKAN ── */}
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-bold text-gray-900">Keahlian yang Dibutuhkan:</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skillsRequired.map((skill, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full text-[13px] font-medium bg-gray-100 text-gray-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* ── DESKRIPSI & RINCIAN PERAN ── */}
                <div className="space-y-4 text-[15px] text-gray-800 leading-relaxed border-t border-gray-100 pt-5">
                  <div>
                    <h3 className="text-[15px] font-bold text-gray-900 mb-2">Tentang Posisi Ini</h3>
                    <p className="text-gray-700">{selectedJob.description}</p>
                  </div>

                  <div>
                    <h4 className="text-[15px] font-bold text-gray-900 mb-2">Tanggung Jawab Utama:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-gray-700">
                      {selectedJob.responsibilities.map((res, i) => (
                        <li key={i}>{res}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[15px] font-bold text-gray-900 mb-2">Kualifikasi &amp; Persyaratan:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-gray-700">
                      {selectedJob.qualifications.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[15px] font-bold text-gray-900 mb-2">Benefit &amp; Fasilitas:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-gray-700">
                      {selectedJob.benefits.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* ── TENTANG PERUSAHAAN ── */}
                <div className="border-t border-gray-100 pt-5 space-y-2">
                  <h3 className="text-[15px] font-bold text-gray-900">Tentang {selectedJob.company}</h3>
                  <p className="text-[15px] text-gray-700 leading-relaxed">{selectedJob.aboutCompany}</p>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: LAMAR PEKERJAAN (EASY APPLY MULTI-STEP)
      ============================================================ */}
      <ApplyJobModal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        job={applyingJob}
        onSuccess={handleApplySuccess}
        defaultProfile={{
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          location: profile.location,
          github: profile.github,
          linkedin: profile.linkedin,
        }}
      />
    </div>
  );
}
