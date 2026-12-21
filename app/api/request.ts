// "use server";
"use client";
import Axios, { AxiosResponse, AxiosRequestConfig, ResponseType } from "axios";
import { cookies } from "next/headers";
import Cookies from "js-cookie";
import { loginPath } from "@/app/lib/safeNext";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

const SESSION_COOKIES = ["access_token", "user_role", "current_classroom_id", "class_category_id", "token_enroll"];

export const clearSessionCookies = () => SESSION_COOKIES.forEach((name) => Cookies.remove(name));

// Bentuk error yang sama untuk semua helper: status, meta BE, dan body lengkap (mis. data.start_time) ikut dibawa.
const toRequestError = (url: string, error: unknown) => {
  const { response, request } = (error ?? {}) as { response?: { status: number; data?: unknown }; request?: unknown };
  if (response) {
    return {
      message: `API Request for ${url} failed with status ${response.status}`,
      status: response.status,
      data: (response.data as { meta?: unknown } | null)?.meta,
      body: response.data,
    };
  }
  if (request) {
    return {
      message: `No response received for API Request to ${url}`,
      request,
      code: Axios.isAxiosError(error) ? error.code : undefined,
    };
  }
  return { message: `Error setting up API Request to ${url}: ${error instanceof Error ? error.message : String(error)}` };
};

// Token ditolak BE (expired/dicabut): bersihkan sesi, lalu arahkan ke login kalau sedang di halaman yang butuh login.
if (typeof window !== "undefined") {
  Axios.interceptors.response.use(undefined, (error: unknown) => {
    if (
      Axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization &&
      !error.config.url?.includes("/auth/logout")
    ) {
      clearSessionCookies();
      if (/^\/(dashboard|kursus)(\/|$)/.test(window.location.pathname)) {
        window.location.href = loginPath(window.location.pathname + window.location.search);
      }
    }
    return Promise.reject(error);
  });
}

// Request
// Access Token + URL
export interface ReadRequestOptions {
  handleMaintenanceLocally?: boolean;
}

export const createRequest = async (url: string, options?: ReadRequestOptions): Promise<any> => {
  const access_token = Cookies.get("access_token");
  
  // const access_token = cookies().get("access_token")?.value ?? "";
  if (!access_token) {
    throw new Error("Access token not found");
  }
  try {
    const config = { ...options, headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.get(`${API_URL}${url}`, config);
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

export const createRequestDownload = async (
  url: string,
  config: AxiosRequestConfig = {}
): Promise<any> => {
  const access_token = Cookies.get("access_token");
  // const access_token = cookies().get("access_token")?.value ?? "";

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const defaultConfig: AxiosRequestConfig = {
      headers: { Authorization: `Bearer ${access_token}` },
      responseType: "arraybuffer" as ResponseType, // Cast responseType ke ResponseType
      ...config,
    };

    const response: AxiosResponse = await Axios.get(
      `${API_URL}${url}`,
      defaultConfig
    );
    return response; // Jangan return `response.data` langsung
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// post request
export const createPostRequest = async (
  url: string,
  data?: Record<string, any> | FormData
): Promise<any> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";

    if (!access_token) {
      throw new Error("Access token not found");
    }

    const config = {
      headers: {
        Authorization: `Bearer ${access_token}`,
        ...(data instanceof FormData
          ? { "Content-Type": "multipart/form-data" }
          : {}),
      },
    };
    const response: AxiosResponse = await Axios.post(
      `${API_URL}${url}`,
      data,
      config
    );
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// Update - put
export const createPutRequest = async (
  url: string,
  data: any,
  access_token?: string
): Promise<any> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    if (!access_token) {
      throw new Error("Access token not found");
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.put(
      `${API_URL}${url}`,
      data,
      config
    );
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// Update - patch
export const createPatchRequest = async (
  url: string,
  data: any,
  access_token?: string
): Promise<any> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    if (!access_token) {
      throw new Error("Access token not found");
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.patch(
      `${API_URL}${url}`,
      data,
      config
    );
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// Delete
export const deleteRequest = async (url: string): Promise<any> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    if (!access_token) {
      throw new Error("Access token not found");
    }
    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };
    const response: AxiosResponse = await Axios.delete(
      `${API_URL}${url}`,
      config
    );
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// No Auth
export const createRequestNoAuth = async (
  url: string
): Promise<any> => {
  try {
    const response: AxiosResponse = await Axios.get(`${API_URL}${url}`);
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};

// Post No Auth
export const createPostRequestNoAuth = async (
  url: string,
  data?: Record<string, any> | FormData
): Promise<any> => {
  try {
    const response: AxiosResponse = await Axios.post(`${API_URL}${url}`, data);
    return response.data;
  } catch (error) {
    throw toRequestError(url, error);
  }
};


export const uploadFile = async (file: File): Promise<{ url: string; file_name: string; file_size: number; mime_type: string }> => {
  try {
    const access_token = Cookies.get("access_token");
    if (!access_token) {
      throw new Error("Access token not found");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response: AxiosResponse = await Axios.post(
      `${API_URL}/api/v3/courses/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    throw error;
  }
};
