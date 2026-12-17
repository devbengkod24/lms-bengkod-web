"use client";

import { createDiscussion, getDiscussions, getListArticles2 } from "../services/discussion";
import { useEffect, useState } from "react";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { toast } from "react-toastify";
import type { DiscussionRecord, ArticleGroup } from "../types/studentDiscussion";

export function useStudentDiscussion(courseId: number, initialArticle: string) {
  const [article, setArticle] = useState(initialArticle);
  const [groups, setGroups] = useState<ArticleGroup[]>([]);
  const [items, setItems] = useState<DiscussionRecord[] | null>(null);
  const [failure, setFailure] = useState("");
  const [articleFailure, setArticleFailure] = useState("");
  const [revision, setRevision] = useState(0);
  const [sort, setSort] = useState<"recent" | "helpful">("recent");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [emoji, setEmoji] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    getListArticles2(courseId).then(({ data }) => {
      if (active) setGroups(Array.isArray(data?.sections) ? data.sections : []);
    }).catch(() => {
      if (active) setArticleFailure("Daftar artikel gagal dimuat. Muat ulang halaman untuk mencoba lagi.");
    });
    return () => { active = false; };
  }, [courseId]);

  useEffect(() => {
    let active = true;
    getDiscussions(courseId, Number(article) || undefined).then(({ data }) => {
      if (!active) return;
      setItems(Array.isArray(data) ? data : []);
      setFailure("");
    }).catch((error) => {
      if (active) setFailure(getApiErrorMessage(error, "Diskusi gagal dimuat. Periksa koneksi dan coba lagi."));
    });
    return () => { active = false; };
  }, [courseId, article, revision]);

  function selectArticle(value: string) {
    resetList();
    setArticle(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("article", value);
    else url.searchParams.delete("article");
    window.history.replaceState(null, "", url);
  }

  function resetList() {
    setItems(null);
    setFailure("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !Number(article) || !title.trim() || !comment.trim()) return;
    setPending(true);
    try {
      const result = await createDiscussion(courseId, { article_id: Number(article), title, comment, images });
      setTitle("");
      setComment("");
      setImages([]);
      toast.success(getApiSuccessMessage(result, "Diskusi berhasil ditambahkan."));
      setRevision((value) => value + 1);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Diskusi gagal dikirim."));
    } finally {
      setPending(false);
    }
  }

  const visible = items?.filter((item) => item.title.toLocaleLowerCase("id-ID").includes(search.trim().toLocaleLowerCase("id-ID")));
  visible?.sort((first, second) => sort === "helpful"
    ? (second.number_of_likes ?? 0) - (first.number_of_likes ?? 0)
    : Date.parse(second.created_at) - Date.parse(first.created_at));

  return { article, groups, failure, articleFailure, sort, setSort, search, setSearch, title, setTitle, comment, setComment, images, setImages, emoji, setEmoji, pending, selectArticle, resetList, setRevision, visible, submit };
}
