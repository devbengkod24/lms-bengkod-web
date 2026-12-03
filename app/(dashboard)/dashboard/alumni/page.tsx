"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import PostModal, { type PostModalData } from "./_components/PostModals";
import { type ActivityPost, loadPosts, savePosts, DEFAULT_AVATAR } from "./_components/postsData";
import { ALUMNI_DIRECTORY, type DirectoryAlumni } from "./_components/alumniDirectory";

interface CommentReply {
  id: number;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
}

interface CommentItem {
  id: number;
  author: string;
  headline?: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  replies?: CommentReply[];
}

/**
 * Alumni Dashboard - Halaman utama (FYP / Feed Postingan Alumni)
 * URL: /dashboard/alumni
 * Murni hanya menampilkan linimasa postingan alumni tanpa banner & widget lain.
 */
export default function AlumniDashboardPage() {
  const currentAlumni = ALUMNI_DIRECTORY[0];
  const [profile, setProfile] = useState({
    name: currentAlumni.name,
    headline: currentAlumni.headline,
    avatarUrl: currentAlumni.avatarUrl || DEFAULT_AVATAR,
  });

  const [posts, setPosts] = useState<ActivityPost[]>([]);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  // ── Interaksi Postingan ──────────────────────────────────────
  // Komentar: id post yang komentar-nya sedang dibuka
  const [activeCommentId, setActiveCommentId] = useState<number | null>(null);
  // Input komentar per post
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  // Daftar komentar per post dengan balasan bertingkat (threaded replies)
  const [comments, setComments] = useState<Record<number, CommentItem[]>>({
    1: [
      {
        id: 101,
        author: "Grace Liu",
        headline: "Analyst at Zepto",
        avatar: "https://i.pravatar.cc/150?img=47",
        text: "Interesting approach to simplifying the AI stack. Having infrastructure, platforms, and model services working together could make scaling AI much more efficient.",
        time: "1w",
        likes: 2,
        replies: [],
      },
      {
        id: 102,
        author: "Kuswanto, S.E",
        headline: "Founder & CEO at APMGN Holding Nusantara | Building Indonesia'...",
        avatar: "https://i.pravatar.cc/150?img=12",
        text: "Perspective Valuable",
        time: "2w",
        likes: 3,
        replies: [],
      },
    ],
  });
  // ID komentar yang sedang dibalas secara inline
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<number | null>(null);
  // Input teks balasan per komentar
  const [replyInputs, setReplyInputs] = useState<Record<number, string>>({});

  // Dropdown bagikan (id post yang dropdown-nya terbuka)
  const [shareDropdownId, setShareDropdownId] = useState<number | null>(null);
  // Modal bagikan disertai pendapat
  const [shareOpinionPost, setShareOpinionPost] = useState<ActivityPost | null>(null);
  const [shareOpinionText, setShareOpinionText] = useState("");

  // Modal kirim ke alumni
  const [sendModalPost, setSendModalPost] = useState<ActivityPost | null>(null);
  const [sendSearch, setSendSearch] = useState("");
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<DirectoryAlumni | null>(null);
  const [sendDirectMessage, setSendDirectMessage] = useState("");
  const [justSentRecipientId, setJustSentRecipientId] = useState<string | null>(null);

  // Sinkronisasi data postingan dengan profil dan localStorage
  useEffect(() => {
    setPosts(loadPosts());
    const handleSync = () => {
      setPosts(loadPosts());
    };
    window.addEventListener("bengkod_posts_updated", handleSync);
    return () => window.removeEventListener("bengkod_posts_updated", handleSync);
  }, []);

  // Ambil data profil aktif jika ada pembaruan di localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bengkod_alumni_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        setProfile({
          name: parsed.name || currentAlumni.name,
          headline: parsed.headline || currentAlumni.headline,
          avatarUrl: parsed.avatarUrl || currentAlumni.avatarUrl || DEFAULT_AVATAR,
        });
      }
    } catch {}
  }, [currentAlumni]);

  // Tutup dropdown share saat klik di luar
  useEffect(() => {
    if (shareDropdownId === null) return;
    const handleClick = () => setShareDropdownId(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [shareDropdownId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleToggleLike = (id: number) => {
    setPosts((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const isLiked = !p.isLiked;
          return {
            ...p,
            isLiked,
            likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
          };
        }
        return p;
      });
      savePosts(updated);
      return updated;
    });
  };

  const handleSavePostModal = (data: PostModalData) => {
    const newPost: ActivityPost = {
      id: Date.now(),
      authorName: profile.name,
      authorAvatar: profile.avatarUrl,
      authorHeadline: profile.headline,
      date: "Baru saja",
      content: data.content,
      visibility: data.visibility,
      imageUrl: data.imageUrl,
      likes: 0,
      isLiked: false,
      commentsCount: 0,
      repostsCount: 0,
      impressions: 1,
    };
    const updated = [newPost, ...posts];
    setPosts(updated);
    savePosts(updated);
    setToast("Postingan berhasil diterbitkan");
    setPostModalOpen(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 py-2">
      {/* Toast Notifikasi */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[90] bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-[14px]">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header FYP Feed Alumni */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E3A8A] tracking-tight">Feed Aktivitas Alumni</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Linimasa interaktif kegiatan dan postingan seluruh alumni Bengkel Koding
          </p>
        </div>
        <button
          id="btn-create-post-feed"
          onClick={() => setPostModalOpen(true)}
          className="px-5 py-2.5 rounded-full text-[15px] font-semibold text-white bg-[#1E3A8A] hover:bg-[#1D4ED8] transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <span>Buat Post</span>
        </button>
      </div>

      {/* ============================================================
          FEED POSTINGAN (MURNI POSTINGAN SAJA - FYP)
      ============================================================ */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 text-[15px]">
            Belum ada postingan di linimasa. Klik tombol &quot;Buat Post&quot; untuk mempublikasikan aktivitas pertama Anda!
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              id={`activity-card-${post.id}`}
              className="border border-gray-200/90 rounded-xl relative shadow-xs hover:border-gray-300 transition-colors bg-white"
            >
              {/* Repost Header jika ada */}
              {post.isRepost && post.repostedBy && (
                <div className="px-5 pt-3.5 pb-2 border-b border-gray-100 flex items-center gap-2 text-[14px] text-gray-600 bg-gray-50/50">
                  <img
                    alt={post.repostedBy}
                    className="w-7 h-7 rounded-full object-cover"
                    src={DEFAULT_AVATAR}
                  />
                  <span>
                    <span className="font-semibold text-gray-900">{post.repostedBy}</span> membagikan ulang ini
                  </span>
                </div>
              )}

              {/* Konten Post Header */}
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3.5">
                    {post.authorAvatar ? (
                      <img
                        alt={post.authorName}
                        className="w-16 h-16 rounded-full object-cover border border-blue-200/80 shadow-sm flex-shrink-0"
                        src={post.authorAvatar}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 flex items-center justify-center flex-shrink-0 shadow-sm text-[#1E3A8A] font-bold text-base">
                        {post.authorName
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <h4 className="text-[17px] font-semibold text-gray-900 leading-tight hover:text-[#1E3A8A] cursor-pointer transition-colors">
                          {post.authorName}
                        </h4>
                      </div>
                      <p className="text-[14px] text-gray-500 leading-snug mt-1">
                        {post.authorHeadline}
                      </p>
                      <div className="flex items-center gap-1.5 text-[13px] text-gray-500 mt-1">
                        <span>{post.date}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                          {post.visibility === "Pengikut" ? (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" />
                                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                              </svg>
                              <span>Pengikut</span>
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="2" />
                              </svg>
                              <span>Semua orang</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Isi Postingan */}
                {post.isRepost && (
                  <div className="mt-3.5">
                    <h5 className="text-[17px] font-semibold text-gray-900">Machine Learning Algorithms Cheatsheet</h5>
                    <p className="text-[15px] text-gray-700 mt-1 leading-relaxed">
                      Ringkasan komprehensif algoritma Machine Learning populer untuk referensi cepat mahasiswa dan alumni Bengkel Koding.
                    </p>
                  </div>
                )}

                <p className="text-[15px] text-gray-800 leading-relaxed mt-3.5 whitespace-pre-line">
                  {post.content.includes("https://") ? (
                    <>
                      {post.content.split("https://")[0]}
                      <a
                        className="text-[#1E3A8A] font-semibold hover:underline"
                        href={"https://" + post.content.split("https://")[1]}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {"https://" + post.content.split("https://")[1]}
                      </a>
                    </>
                  ) : (
                    post.content
                  )}
                </p>
              </div>

              {/* GAMBAR POSTINGAN */}
              {post.imageUrl && (
                <div className="px-5 pb-5">
                  <img
                    src={post.imageUrl}
                    alt="Gambar postingan"
                    className="w-full max-h-[420px] object-cover rounded-xl border border-gray-200/80"
                  />
                </div>
              )}

              {/* TABLE PREVIEW EMBED */}
              {post.tablePreview && (
                <div className="border-y border-gray-200/80 bg-gray-50/50 p-4 sm:p-5 overflow-x-auto">
                  <div className="w-full bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="bg-[#1E3A8A] text-white px-4 py-2.5 flex items-center justify-between text-[14px] font-semibold">
                      <span>Cheatsheet Machine Learning Algorithms</span>
                      <span className="text-[13px] font-normal bg-white/20 px-2 py-0.5 rounded">Ringkasan Materi</span>
                    </div>
                    <table className="w-full border-collapse text-[14px]">
                      <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                        <tr>
                          <th className="p-2.5 text-left">Algoritma</th>
                          <th className="p-2.5 text-left">Tipe</th>
                          <th className="p-2.5 text-left">Formula Utama</th>
                          <th className="p-2.5 text-left">Kelebihan</th>
                          <th className="p-2.5 text-left">Contoh Nyata</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700">
                        {post.tablePreview.rows.map((r, idx) => (
                          <tr key={idx} className="hover:bg-blue-50/20 transition-colors">
                            <td className="p-2.5 font-semibold text-[#1E3A8A]">{r.col1}</td>
                            <td className="p-2.5">{r.col2}</td>
                            <td className="p-2.5 text-[14px] text-gray-600">{r.col3}</td>
                            <td className="p-2.5">{r.col4}</td>
                            <td className="p-2.5 text-gray-600">{r.col5}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Baris Reaksi & Statistik Interaksi */}
              <div className="px-5 py-2.5 border-t border-gray-100 flex items-center justify-between text-[14px] text-gray-500">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[12px]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                    </svg>
                  </span>
                  <span className="font-medium text-gray-700">{post.likes} menyukai</span>
                </div>
                <div className="flex items-center gap-4 text-gray-500">
                  <span>{post.commentsCount} komentar</span>
                  <span>{post.repostsCount} dibagikan</span>
                </div>
              </div>

              {/* Tombol Interaksi (Like, Comment, Repost, Send) */}
              <div className="px-5 py-1.5 flex items-center justify-around border-b border-gray-100 text-[15px] font-semibold text-gray-600">
                <button
                  id={`btn-like-${post.id}`}
                  onClick={() => handleToggleLike(post.id)}
                  className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${
                    post.isLiked ? "text-[#1E3A8A] font-bold bg-blue-50" : ""
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={post.isLiked ? "#1E3A8A" : "none"}>
                    <path
                      d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Suka</span>
                </button>

                {/* KOMENTAR — toggle dropdown */}
                <button
                  id={`btn-comment-${post.id}`}
                  onClick={() => setActiveCommentId(activeCommentId === post.id ? null : post.id)}
                  className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${activeCommentId === post.id ? "text-[#1E3A8A]" : ""}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Komentar</span>
                </button>

                {/* BAGIKAN — dropdown menu */}
                <div className="relative">
                  <button
                    id={`btn-share-${post.id}`}
                    onClick={(e) => { e.stopPropagation(); setShareDropdownId(shareDropdownId === post.id ? null : post.id); }}
                    className={`flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer ${post.repostsCount > 0 && post.isRepost ? "text-emerald-600" : ""}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M17 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M21 13v2a4 4 0 01-4 4H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Bagikan</span>
                  </button>

                  {/* Dropdown menu Bagikan — Muncul rapi di bawah tombol */}
                  {shareDropdownId === post.id && (
                    <div
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[260px] bg-white rounded-xl shadow-2xl border border-gray-200/90 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => {
                          setShareOpinionPost(post);
                          setShareOpinionText("");
                          setShareDropdownId(null);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-[15px] font-semibold text-gray-900">Bagikan disertai pendapat</span>
                      </button>
                      <div className="border-t border-gray-100" />
                      <button
                        onClick={() => {
                          // Repost instan
                          const reposted: ActivityPost = {
                            ...post,
                            id: Date.now(),
                            isRepost: true,
                            repostedBy: profile.name,
                            date: "Baru saja",
                            likes: 0,
                            isLiked: false,
                            commentsCount: 0,
                            repostsCount: 0,
                            impressions: 1,
                          };
                          const updated = [reposted, ...posts];
                          setPosts(updated);
                          savePosts(updated);
                          setToast("Postingan berhasil dibagikan ulang");
                          setShareDropdownId(null);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                          <path d="M17 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 13v2a4 4 0 01-4 4H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-[15px] font-semibold text-gray-900">Bagikan secara instan</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* KIRIM */}
                <button
                  id={`btn-send-${post.id}`}
                  onClick={() => {
                    setSendModalPost(post);
                    setSendSearch("");
                    setSelectedRecipient(null);
                    setSendDirectMessage("");
                    setJustSentRecipientId(null);
                  }}
                  className="flex items-center gap-2 py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Kirim</span>
                </button>
              </div>

              {/* Footer Analytics */}
              <div className="px-5 py-2.5 flex items-center justify-between text-[14px] text-gray-500 bg-gray-50/70 border-t border-gray-100">
                <div className="flex items-center gap-2 font-medium text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{post.impressions} impresi dilihat</span>
                </div>
                <button className="font-semibold text-[#1E3A8A] hover:underline flex items-center gap-1 cursor-pointer">
                  <span>Lihat analitik</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              {/* ── DROPDOWN KOMENTAR ── */}
              {activeCommentId === post.id && (
                <div className="border-t border-gray-100 bg-white px-5 py-4">
                  {/* Input komentar baru */}
                  <div className="flex items-start gap-3 mb-4">
                    <img
                      src={profile.avatarUrl || "/img/user.png"}
                      alt="Avatar"
                      className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200"
                    />
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Tulis komentar..."
                        value={commentInputs[post.id] || ""}
                        onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && (commentInputs[post.id] || "").trim()) {
                            const newComment: CommentItem = {
                              id: Date.now(),
                              author: profile.name,
                              avatar: profile.avatarUrl || "/img/user.png",
                              text: (commentInputs[post.id] || "").trim(),
                              time: "Baru saja",
                              likes: 0,
                              replies: [],
                            };
                            setComments((prev) => ({
                              ...prev,
                              [post.id]: [...(prev[post.id] || []), newComment],
                            }));
                            setCommentInputs((prev) => ({ ...prev, [post.id]: "" }));
                          }
                        }}
                        className="w-full px-4 py-2.5 pr-20 rounded-full border border-gray-200 bg-gray-50 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
                      />
                      <button
                        type="button"
                        id={`btn-send-comment-${post.id}`}
                        onClick={() => {
                          const val = (commentInputs[post.id] || "").trim();
                          if (!val) return;
                          const newComment: CommentItem = {
                            id: Date.now(),
                            author: profile.name,
                            avatar: profile.avatarUrl || "/img/user.png",
                            text: val,
                            time: "Baru saja",
                            likes: 0,
                            replies: [],
                          };
                          setComments((prev) => ({
                            ...prev,
                            [post.id]: [...(prev[post.id] || []), newComment],
                          }));
                          setCommentInputs((prev) => ({ ...prev, [post.id]: "" }));
                        }}
                        className={`absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold transition-colors cursor-pointer ${
                          (commentInputs[post.id] || "").trim()
                            ? "text-[#1E3A8A] hover:text-[#1D4ED8]"
                            : "text-gray-400 hover:text-gray-500"
                        }`}
                      >
                        Send
                      </button>
                    </div>
                  </div>

                  {/* Sortir & daftar komentar */}
                  {(comments[post.id] || []).length > 0 && (
                    <>
                      <div className="flex items-center gap-1 mb-3 text-[14px] font-semibold text-gray-700">
                        <span>Paling relevan</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                      <div className="space-y-4">
                        {(comments[post.id] || []).map((c) => (
                          <div key={c.id} className="flex items-start gap-3">
                            <img src={c.avatar} alt={c.author} className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200" />
                            <div className="flex-1 min-w-0">
                              <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                                <p className="text-[14px] font-semibold text-gray-900">{c.author}</p>
                                <p className="text-[14px] text-gray-700 mt-0.5 leading-relaxed">{c.text}</p>
                              </div>
                              <div className="flex items-center gap-4 mt-2 px-1 text-gray-700">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setComments((prev) => ({
                                      ...prev,
                                      [post.id]: (prev[post.id] || []).map((item) =>
                                        item.id === c.id
                                          ? { ...item, likes: (item.likes || 0) + 1 }
                                          : item
                                      ),
                                    }));
                                  }}
                                  className="flex items-center gap-1.5 text-[14px] font-bold text-gray-800 hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                  title="Suka komentar"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                                  </svg>
                                  <span>{c.likes > 0 ? c.likes : ""}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveReplyCommentId(activeReplyCommentId === c.id ? null : c.id);
                                  }}
                                  className={`flex items-center text-gray-800 hover:text-[#1E3A8A] transition-colors cursor-pointer ${
                                    activeReplyCommentId === c.id ? "text-[#1E3A8A]" : ""
                                  }`}
                                  title="Balas komentar ini"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                    <line x1="8" y1="10" x2="16" y2="10" />
                                  </svg>
                                </button>
                                <span className="text-[13px] text-gray-400 font-normal">{c.time}</span>
                              </div>

                              {/* Daftar Balasan Komentar jika ada */}
                              {c.replies && c.replies.length > 0 && (
                                <div className="space-y-3 mt-3 pl-2 sm:pl-3 relative">
                                  <div className="absolute -left-2 top-0 bottom-3 w-0.5 bg-gray-200" />
                                  {c.replies.map((reply) => (
                                    <div key={reply.id} className="flex items-start gap-2.5 relative">
                                      <div className="absolute -left-2 top-3 w-2.5 border-b-2 border-gray-200" />
                                      <img
                                        src={reply.avatar}
                                        alt={reply.author}
                                        className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200"
                                      />
                                      <div className="flex-1 min-w-0">
                                        <div className="bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
                                          <p className="text-[13px] font-bold text-gray-900">{reply.author}</p>
                                          <p className="text-[13px] text-gray-700 mt-0.5 leading-relaxed">
                                            <span className="font-semibold text-[#1E3A8A] mr-1">@{c.author}</span>
                                            {reply.text}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 px-1 text-gray-600">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setComments((prev) => ({
                                                ...prev,
                                                [post.id]: (prev[post.id] || []).map((item) =>
                                                  item.id === c.id
                                                    ? {
                                                        ...item,
                                                        replies: item.replies?.map((r) =>
                                                          r.id === reply.id ? { ...r, likes: (r.likes || 0) + 1 } : r
                                                        ),
                                                      }
                                                    : item
                                                ),
                                              }));
                                            }}
                                            className="flex items-center gap-1 text-[12px] font-bold text-gray-700 hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                          >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                                            </svg>
                                            <span>{reply.likes > 0 ? reply.likes : ""}</span>
                                          </button>
                                          <span className="text-[12px] text-gray-400">{reply.time}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Kolom Balas Inline Langsung di Bawah Komentar Ini */}
                              {activeReplyCommentId === c.id && (
                                <div className="flex items-start gap-2.5 mt-3 pl-2 sm:pl-3 relative animate-in fade-in slide-in-from-top-1 duration-150">
                                  <div className="absolute -left-2.5 top-0 h-4 w-3 border-l-2 border-b-2 border-gray-200 rounded-bl-xl pointer-events-none" />

                                  <img
                                    src={profile.avatarUrl || "/img/user.png"}
                                    alt={profile.name}
                                    className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200 mt-1 z-10"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="relative flex items-center bg-white rounded-full border border-gray-300 focus-within:border-[#1E3A8A] focus-within:ring-2 focus-within:ring-[#1E3A8A]/10 px-3.5 py-1.5 transition-all shadow-2xs">
                                      <span className="font-bold text-[13px] text-gray-900 mr-1.5 flex-shrink-0 select-none">
                                        {c.author}
                                      </span>
                                      <input
                                        type="text"
                                        autoFocus
                                        placeholder="Tulis balasan..."
                                        value={replyInputs[c.id] || ""}
                                        onChange={(e) => setReplyInputs((prev) => ({ ...prev, [c.id]: e.target.value }))}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" && (replyInputs[c.id] || "").trim()) {
                                            const newReply: CommentReply = {
                                              id: Date.now(),
                                              author: profile.name,
                                              avatar: profile.avatarUrl || "/img/user.png",
                                              text: (replyInputs[c.id] || "").trim(),
                                              time: "Baru saja",
                                              likes: 0,
                                            };
                                            setComments((prev) => ({
                                              ...prev,
                                              [post.id]: (prev[post.id] || []).map((item) =>
                                                item.id === c.id
                                                  ? { ...item, replies: [...(item.replies || []), newReply] }
                                                  : item
                                              ),
                                            }));
                                            setReplyInputs((prev) => ({ ...prev, [c.id]: "" }));
                                            setActiveReplyCommentId(null);
                                          }
                                        }}
                                        className="flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none min-w-0"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const val = (replyInputs[c.id] || "").trim();
                                          if (!val) return;
                                          const newReply: CommentReply = {
                                            id: Date.now(),
                                            author: profile.name,
                                            avatar: profile.avatarUrl || "/img/user.png",
                                            text: val,
                                            time: "Baru saja",
                                            likes: 0,
                                          };
                                          setComments((prev) => ({
                                            ...prev,
                                            [post.id]: (prev[post.id] || []).map((item) =>
                                              item.id === c.id
                                                ? { ...item, replies: [...(item.replies || []), newReply] }
                                                : item
                                            ),
                                          }));
                                          setReplyInputs((prev) => ({ ...prev, [c.id]: "" }));
                                          setActiveReplyCommentId(null);
                                        }}
                                        disabled={!(replyInputs[c.id] || "").trim()}
                                        className={`ml-2 text-[13px] font-semibold transition-colors cursor-pointer flex-shrink-0 ${
                                          (replyInputs[c.id] || "").trim()
                                            ? "text-[#1E3A8A] hover:text-[#1D4ED8]"
                                            : "text-gray-400 hover:text-gray-500"
                                        }`}
                                      >
                                        Send
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ======================================================
          MODAL: BUAT POSTINGAN BARU
      ====================================================== */}
      <PostModal
        open={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        onSave={handleSavePostModal}
        authorName={profile.name}
        authorAvatar={profile.avatarUrl}
        authorHeadline={profile.headline}
        initialData={null}
      />

      {/* ======================================================
          MODAL: BAGIKAN DISERTAI PENDAPAT
      ====================================================== */}
      {shareOpinionPost && (
        <div
          id="modal-share-opinion-dashboard"
          className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShareOpinionPost(null);
          }}
        >
          <div
            style={{ width: "95vw", maxWidth: "620px" }}
            className="bg-white rounded-2xl border border-gray-200/90 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Header Modal */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={profile.avatarUrl || "/img/user.png"}
                  alt={profile.name}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200 ring-2 ring-blue-50"
                />
                <div>
                  <h4 className="font-bold text-gray-900 text-[15px]">{profile.name}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full border border-gray-200 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                        <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="2" />
                        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      <span>Posting ke Semua orang</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareOpinionPost(null)}
                className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Input Pemikiran & Preview Post */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <textarea
                autoFocus
                rows={3}
                value={shareOpinionText}
                onChange={(e) => setShareOpinionText(e.target.value)}
                placeholder="Tambahkan pemikiran Anda (Opsional)"
                className="w-full resize-none text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none leading-relaxed"
              />

              {/* Preview Box dari Post Asli */}
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={shareOpinionPost.authorAvatar || "/img/user.png"}
                      alt={shareOpinionPost.authorName}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                      <p className="font-bold text-[14px] text-gray-900">{shareOpinionPost.authorName}</p>
                      <p className="text-[12px] text-gray-500 truncate max-w-[320px]">
                        {shareOpinionPost.authorHeadline || "Alumni Bengkel Koding"}
                      </p>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#1E3A8A] flex items-center gap-1 cursor-pointer hover:underline">
                    + Ikuti
                  </span>
                </div>
                <p className="text-[13px] text-gray-800 leading-relaxed line-clamp-3">
                  {shareOpinionPost.content}
                </p>
                {shareOpinionPost.imageUrl && (
                  <div className="rounded-lg overflow-hidden border border-gray-200 max-h-48 bg-gray-100 flex items-center justify-center">
                    <img
                      src={shareOpinionPost.imageUrl}
                      alt="Pratinjau Media"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer Modal */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3 text-gray-500">
                <button
                  type="button"
                  title="Tambahkan emoji"
                  className="p-2 hover:bg-gray-100 hover:text-gray-700 rounded-full transition-colors cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="9" y1="9" x2="9.01" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="15" y1="9" x2="15.01" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShareOpinionPost(null)}
                  className="px-4 py-2 text-[14px] font-semibold text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const newRepost: ActivityPost = {
                      id: Date.now(),
                      authorName: profile.name,
                      authorHeadline: profile.headline,
                      authorAvatar: profile.avatarUrl || "/img/user.png",
                      date: "Baru saja",
                      content: shareOpinionText.trim()
                        ? `${shareOpinionText.trim()}\n\n---\nRepost dari @${shareOpinionPost.authorName}:\n${shareOpinionPost.content}`
                        : shareOpinionPost.content,
                      imageUrl: shareOpinionPost.imageUrl,
                      likes: 0,
                      isLiked: false,
                      commentsCount: 0,
                      repostsCount: 0,
                      impressions: 1,
                      isRepost: true,
                      repostedBy: profile.name,
                    };
                    const updated = [newRepost, ...posts];
                    setPosts(updated);
                    savePosts(updated);
                    setShareOpinionPost(null);
                    setShareOpinionText("");
                    setToast("Postingan berhasil dibagikan dengan pemikiran Anda");
                  }}
                  className="px-6 py-2 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold rounded-full shadow-sm cursor-pointer transition-colors"
                >
                  Bagikan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          MODAL: KIRIM KE ALUMNI LAIN (GAMBAR 5 & GAMBAR 6)
      ====================================================== */}
      {sendModalPost && (
        <div
          id="modal-send-post-dashboard"
          className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSendModalPost(null);
          }}
        >
          <div
            style={{ width: "95vw", maxWidth: "600px" }}
            className="bg-white rounded-2xl border border-gray-200/90 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* TAMPILAN 1: PILIH ALUMNI */}
            {!selectedRecipient ? (
              <>
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-[17px] font-bold text-gray-900">Kirim dalam Pesan Pribadi</h3>
                    <p className="text-[13px] text-gray-500 mt-0.5">Pilih alumni yang ingin Anda bagikan postingan ini</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* Pencarian Alumni */}
                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                  <div className="relative">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <input
                      type="text"
                      autoFocus
                      value={sendSearch}
                      onChange={(e) => setSendSearch(e.target.value)}
                      placeholder="Ketik satu atau beberapa nama alumni..."
                      className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 shadow-sm"
                    />
                  </div>
                </div>

                {/* Daftar Alumni */}
                <div className="p-4 overflow-y-auto space-y-2 flex-1 max-h-[380px]">
                  {ALUMNI_DIRECTORY.filter((a) => {
                    if (!sendSearch.trim()) return true;
                    const q = sendSearch.toLowerCase();
                    return (
                      a.name.toLowerCase().includes(q) ||
                      a.headline.toLowerCase().includes(q) ||
                      a.batch.toLowerCase().includes(q)
                    );
                  }).map((alumni) => {
                    const isSent = sentTo.includes(alumni.id);
                    return (
                      <div
                        key={alumni.id}
                        onClick={() => {
                          setSelectedRecipient(alumni);
                          setSendDirectMessage("");
                        }}
                        className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={alumni.avatarUrl || "/img/user.png"}
                            alt={alumni.name}
                            className="w-11 h-11 rounded-full object-cover border border-gray-200 flex-shrink-0"
                            onError={(e) => { (e.target as HTMLImageElement).src = "/img/user.png"; }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-[14px] text-gray-900 group-hover:text-[#1E3A8A] truncate">
                                {alumni.name}
                              </p>
                              {alumni.isVerified && (
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#1E3A8A" className="flex-shrink-0">
                                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#1E3A8A" />
                                </svg>
                              )}
                            </div>
                            <p className="text-[12px] text-gray-500 truncate max-w-[280px]">
                              {alumni.headline}
                            </p>
                            <span className="text-[11px] font-medium text-gray-400">
                              Angkatan {alumni.batch}
                            </span>
                          </div>
                        </div>

                        {/* Tombol Status / Kirim */}
                        <div className="flex-shrink-0 ml-3">
                          {isSent ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-semibold border border-emerald-200">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              Terkirim
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecipient(alumni);
                                setSendDirectMessage("");
                              }}
                              className="px-4 py-1.5 rounded-full border border-[#1E3A8A] text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                            >
                              Kirim
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Daftar */}
                <div className="px-6 py-3.5 border-t border-gray-100 flex items-center justify-between bg-gray-50/70">
                  <span className="text-[13px] text-gray-500">
                    Klik nama alumni untuk membuka kolom percakapan
                  </span>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : (
              /* TAMPILAN 2: PERCAKAPAN DENGAN USER */
              <>
                {/* Header Chat */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRecipient(null)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 transition-colors cursor-pointer mr-1"
                      title="Kembali ke daftar alumni"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <img
                      src={selectedRecipient.avatarUrl || "/img/user.png"}
                      alt={selectedRecipient.name}
                      className="w-11 h-11 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                      <h4 className="font-bold text-gray-900 text-[15px]">{selectedRecipient.name}</h4>
                      <p className="text-[12px] text-gray-500 truncate max-w-[300px]">
                        {selectedRecipient.headline}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSendModalPost(null)}
                    className="text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>

                {/* Body Pesan / Obrolan */}
                <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-gray-50/50 max-h-[420px]">
                  {/* Status Notifikasi Terkirim jika baru saja dikirim */}
                  {justSentRecipientId === selectedRecipient.id && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-[13px] flex items-center gap-2 animate-in fade-in">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Postingan berhasil dikirim ke <strong>{selectedRecipient.name}</strong></span>
                    </div>
                  )}

                  {/* Bubble Lampiran Postingan yang dibagikan */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-2.5">
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Melampirkan Postingan:</span>
                    </div>
                    <div className="flex items-center gap-2.5 pt-1">
                      <img
                        src={sendModalPost.authorAvatar || "/img/user.png"}
                        alt={sendModalPost.authorName}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200"
                      />
                      <div>
                        <p className="font-bold text-[13px] text-gray-900">{sendModalPost.authorName}</p>
                        <p className="text-[11px] text-gray-400">{sendModalPost.date}</p>
                      </div>
                    </div>
                    <p className="text-[13px] text-gray-700 leading-relaxed line-clamp-3 bg-gray-50/70 p-2.5 rounded-lg border border-gray-100">
                      {sendModalPost.content}
                    </p>
                    {sendModalPost.imageUrl && (
                      <div className="rounded-lg overflow-hidden border border-gray-200 max-h-36 bg-gray-100">
                        <img
                          src={sendModalPost.imageUrl}
                          alt="Media Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Rekomendasi Pesan Singkat (Chips) */}
                  <div>
                    <p className="text-[12px] font-semibold text-gray-500 mb-2">Pesan Cepat:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Coba lihat postingan ini! 👀",
                        "Keren banget materinya! 🚀",
                        "Bisa bermanfaat untuk proyek kita",
                        "Diskusi bareng tentang ini yuk!",
                      ].map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSendDirectMessage(chip)}
                          className="text-[12px] px-3 py-1 rounded-full bg-white border border-gray-200 hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors cursor-pointer text-gray-700 shadow-2xs"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input Pesan Pribadi */}
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-1.5">
                      Tulis pesan pengantar (Opsional):
                    </label>
                    <textarea
                      rows={3}
                      value={sendDirectMessage}
                      onChange={(e) => setSendDirectMessage(e.target.value)}
                      placeholder={`Halo ${selectedRecipient.name.split(" ")[0]}, ini postingan yang menurutku menarik...`}
                      className="w-full p-3 rounded-xl border border-gray-200 bg-white text-[14px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 shadow-sm resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Footer Chat */}
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
                  <button
                    type="button"
                    onClick={() => setSelectedRecipient(null)}
                    className="px-4 py-2 text-[14px] font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Kembali
                  </button>
                  <button
                    type="button"
                    id="btn-confirm-send-message-dashboard"
                    onClick={() => {
                      if (!sentTo.includes(selectedRecipient.id)) {
                        setSentTo((prev) => [...prev, selectedRecipient.id]);
                      }
                      setJustSentRecipientId(selectedRecipient.id);
                      setToast(`Postingan berhasil dikirim ke ${selectedRecipient.name}`);
                      setTimeout(() => {
                        setSelectedRecipient(null);
                        setSendModalPost(null);
                      }, 1200);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold rounded-full shadow-sm cursor-pointer transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Kirim Pesan</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
