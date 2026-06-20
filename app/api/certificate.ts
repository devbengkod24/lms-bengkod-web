import { createRequestNoAuth } from "./request";

export const checkCertificateV3 = async (certificate_code: string) =>
  createRequestNoAuth(`/api/v3/public/certificates/verify/${certificate_code}`);