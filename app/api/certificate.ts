import { createPostRequestNoAuth } from "./request";

export const checkCertificate = async (certificate_code: string) =>
  createPostRequestNoAuth(`/api/v2/verify-certificate`, {
    certificate_code: certificate_code,
  });
