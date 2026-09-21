import { AxiosResponse } from "axios";
import { createRequestNoAuth } from "./request";

// Statistics
export const getStatistics = async (): Promise<AxiosResponse> =>
  createRequestNoAuth("/api/v1/public/homepage/dashboard");

// Testimonies
export const getTestimonies = async (): Promise<AxiosResponse> =>
  createRequestNoAuth("/api/v1/public/homepage/testimonies");

// FAQs
export const getFaqs = async (): Promise<AxiosResponse> =>
  createRequestNoAuth("/api/v1/public/homepage/faqs");

// List All Path
export const getHomeListPath = async (): Promise<AxiosResponse> =>
  createRequestNoAuth("/api/v1/public/homepage/paths");

// Path Detail
export const getHomePathDetail = async (
  pathId: number
): Promise<AxiosResponse> =>
  createRequestNoAuth(`/api/v1/public/homepage/paths/${pathId}/course-detail`);

// List All Paths Grouped by Category (V3)
export const getHomeListPathV3 = async (): Promise<AxiosResponse> =>
  createRequestNoAuth("/api/v3/public/paths");

// Path Detail (V3)
export const getHomePathDetailV3 = async (
  pathId: number
): Promise<AxiosResponse> =>
  createRequestNoAuth(`/api/v3/public/paths/${pathId}/detail`);

