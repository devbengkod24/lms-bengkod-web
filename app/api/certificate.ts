import { createRequestNoAuth } from "./request";

export const checkCertificate = async (certificate_code: string) =>
  createRequestNoAuth(`/api/v1/public/certificate/${certificate_code}`);
