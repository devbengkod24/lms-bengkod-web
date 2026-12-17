"use client";

import { getProfile } from "../services/certificateProfile";
import { useEffect, useState } from "react";
import { findCertificate, type StudentCertificate } from "../services/certificates";

export function useCertificateDetail(id: string, preferredPage: number) {
  const [certificate, setCertificate] = useState<StudentCertificate | null>(null);
  const [owner, setOwner] = useState<{ name?: string; identity_code?: string }>({});
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    findCertificate(id, preferredPage, () => active).then((result) => {
      if (!active) return;
      setCertificate(result);
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    getProfile().then(({ data }) => {
      if (active && data) setOwner(data);
    }).catch(() => {});
    return () => { active = false; };
  }, [id, preferredPage, attempt]);

  const verifyPath = certificate?.certificate_code
    ? `/verifikasi-sertifikat?code=${encodeURIComponent(certificate.certificate_code)}`
    : "";

  return { certificate, owner, state, setState, setAttempt, verifyPath };
}
