"use client";

import { getPathByCategories, getDecryptedToken } from "../services/enrollment";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { AvailablePath } from "../types/enrollPath";

export function useEnrollPath() {
  const router = useRouter();
  const [paths, setPaths] = useState<AvailablePath[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      let categoryId = Number(Cookies.get("class_category_id"));
      const hasToken = Boolean(Cookies.get("token_enroll"));
      const encrypted = Cookies.get("enrypted_enroll_token");
      if ((!categoryId || !hasToken) && !encrypted) {
        router.push("/dashboard/student");
        return;
      }

      try {
        if ((!categoryId || !hasToken) && encrypted) {
          const { data } = await getDecryptedToken(encrypted);
          if (!active) return;
          if (!data?.category_class_id || !data.token) {
            setError("Tautan pendaftaran tidak valid. Buka kembali tautan dari dosen.");
            return;
          }
          categoryId = Number(data.category_class_id);
          Cookies.set("class_category_id", String(categoryId), { expires: 1 });
          Cookies.set("token_enroll", data.token, { expires: 1 });
        }
        const { data } = await getPathByCategories(categoryId);
        if (!active) return;
        setPaths(Array.isArray(data) ? data : []);
        Cookies.remove("enrypted_enroll_token");
      } catch (failure) {
        if (active) setError(getApiErrorMessage(failure, "Pilihan jalur gagal dimuat. Periksa koneksi atau buka kembali tautan pendaftaran."));
      }
    }

    void load();
    return () => { active = false; };
  }, [router, attempt]);

  const search = query.trim().toLocaleLowerCase("id-ID");
  const visible = paths?.filter((path) => path.path_name.toLocaleLowerCase("id-ID").includes(search));

  return { router, error, setError, query, setQuery, setAttempt, visible, search };
}
