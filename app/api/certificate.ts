import {
  createPostRequest,
  createRequest,
  createRequestNoAuth,
} from "./request";

export const checkCertificate = async (certificate_code: string) =>
  createRequestNoAuth(`/certificate/${certificate_code}`);
