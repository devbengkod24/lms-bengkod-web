"use client";

import { useStudentDiscussion } from "../hooks/useStudentDiscussion";
import Link from "next/link";
import EmojiPicker from "emoji-picker-react";
import { RiArrowLeftLine, RiImageAddLine, RiEmotionLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import { StudentDataState, StudentSearch, studentTypography } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import DiscussionItem from "./DiscussionItem";
import { StudentHeader } from "@/features/student/components";

export function StudentDiscussion({ courseId, initialArticle }: { courseId: number; initialArticle: string }) {
  const { article, groups, failure, articleFailure, sort, setSort, search, setSearch, title, setTitle, comment, setComment, images, setImages, emoji, setEmoji, pending, selectArticle, resetList, setRevision, visible, submit } = useStudentDiscussion(courseId, initialArticle);

  return (
    <div data-student-v3 className={studentTypography + " min-h-screen bg-canvas"}>
      <StudentHeader />
      <main className="mx-auto max-w-7xl space-y-4 px-4 py-5 sm:px-6">
        <Link href={`/kursus/${courseId}/artikel/${Number(article) || 0}`} className="inline-flex items-center gap-2 text-sm font-medium text-navy800 hover:underline">
          <RiArrowLeftLine aria-hidden="true" className="size-4" /> Kembali ke materi
        </Link>
        <div className="grid items-start gap-4 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
          <fieldset className="space-y-3 rounded-xl border border-line bg-surface p-4" aria-label="Urutkan diskusi">
            <p className="text-sm font-semibold text-ink">Urutkan berdasarkan</p>
            <label className="flex items-center gap-2 text-sm"><input type="radio" name="sort" checked={sort === "recent"} onChange={() => setSort("recent")} className="accent-navy800" />Terbaru</label>
            <label className="flex items-center gap-2 text-sm"><input type="radio" name="sort" checked={sort === "helpful"} onChange={() => setSort("helpful")} className="accent-navy800" />Paling banyak terbantu</label>
          </fieldset>
          <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:px-5">
              <StudentSearch aria-label="Cari judul diskusi" placeholder="Cari judul diskusi…" value={search} onChange={(event) => setSearch(event.target.value)} />
              <select aria-label="Pilih artikel" value={article} onChange={(event) => selectArticle(event.target.value)} className="h-10 max-w-full rounded-lg border border-lineStrong bg-surface px-2 text-sm">
                <option value="">Semua artikel</option>
                {groups.map((group) => <optgroup label={group.name} key={group.id}>
                  {group.articles?.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}
                </optgroup>)}
              </select>
              {articleFailure && <p role="alert" className="text-sm text-danger">{articleFailure}</p>}
            </div>
            <form onSubmit={submit} className="space-y-3 p-4 sm:px-5">
              <input required aria-label="Judul diskusi" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Tuliskan judul diskusimu"
                className="h-10 w-full rounded-lg border border-lineStrong px-3 text-sm" />
              <textarea required aria-label="Isi diskusi" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Diskusikan ide atau masalah yang Anda hadapi"
                className="min-h-20 w-full resize-y rounded-lg border border-lineStrong p-3 text-sm" />
              {images.map((image, index) => <button type="button" key={`${index}-${image.name}`} className="mr-2 rounded-md bg-navy50 px-2 py-1 text-xs text-navy800"
                onClick={() => setImages((previous) => previous.filter((_, i) => i !== index))}>Hapus {image.name}</button>)}
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-canvas p-1.5">
                <Button type="button" variant="ghost" size="icon" aria-label="Tambahkan emoji" aria-expanded={emoji} onClick={() => setEmoji(!emoji)}><RiEmotionLine aria-hidden="true" /></Button>
                <label className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md hover:bg-navy50">
                  <RiImageAddLine aria-hidden="true" className="size-4" />
                  <input type="file" multiple accept="image/*" aria-label="Tambahkan gambar" className="sr-only" onChange={(event) => {
                    const selected = Array.from(event.target.files ?? []);
                    setImages((previous) => [...previous, ...selected]);
                  }} />
                </label>
                {!article && <span className="text-xs text-muted-foreground">Pilih artikel untuk memulai diskusi.</span>}
                <Button className="ml-auto h-[37px] min-w-[75px] rounded-lg bg-navy800 shadow-none hover:bg-navy700" disabled={pending || !article}>{pending ? "Mengirim…" : "Kirim"}</Button>
              </div>
              {emoji && <EmojiPicker width="100%" onEmojiClick={({ emoji: symbol }) => {
                setComment((previous) => previous + symbol);
                setEmoji(false);
              }} />}
            </form>
            <div aria-label="Daftar diskusi">
              {failure ? <StudentDataState state="error" message={failure} retry={() => { resetList(); setRevision((value) => value + 1); }} />
                : !visible ? <StudentDataState state="loading" message="Memuat diskusi…" />
                  : !visible.length ? <StudentDataState state="empty" message={search ? "Tidak ada diskusi yang cocok." : "Belum ada diskusi pada pilihan ini."} />
                    : visible.map((item) => <DiscussionItem key={item.id} studentTheme discussion={item} idCourse={String(courseId)} afterLike={() => setRevision((value) => value + 1)} />)}
            </div>
          </section>
        </div>
      </main>
      <ToastContainer />
    </div>
  );
}
