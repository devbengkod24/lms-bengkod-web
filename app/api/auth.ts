import Axios, { AxiosResponse } from "axios";
import { LoginResponse } from "@/features/shared/types/auth";
import Cookies from "js-cookie";
import { clearSessionCookies, createPostRequestNoAuth, createPutRequest } from "./request";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// Authentication
export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  try {
    const apiUrl = `${API_URL}/api/v1/auth/login`;
    const response: AxiosResponse = await Axios.post(apiUrl, {
      email: email,
      password: password,
    });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw {
        message: error.response.data?.meta?.message || error.message,
        status: error.response.status,
        data: error.response.data?.meta || error.response.data,
      };
    }
    throw error;
  }
};

// Logout
export const logout = async (): Promise<void> => {
  const access_token = Cookies.get("access_token");

  try {
    const apiUrl = `${API_URL}/api/v1/auth/logout`;
    const config = {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    };
    await Axios.post(apiUrl, null, config);
  } catch {
    // Token mati/expired: sesi lokal tetap dibersihkan supaya pemanggil selalu bisa redirect.
  } finally {
    clearSessionCookies();
    if (typeof window !== "undefined") {
      window.location.href = "/masuk";
    }
  }
};

// Change Profile /api/v1/auth/profile
export const putProfile = async (
  old_password: string,
  new_password: string,
  retype_password: string
): Promise<AxiosResponse> =>
  createPutRequest("/api/v1/auth/profile", {
    old_password: old_password,
    new_password: new_password,
    retype_password: retype_password,
  });

// Update Assistant Phone /api/v1/auth/profile
export const putProfilePhone = async (
  phone: string | null
): Promise<AxiosResponse> =>
  createPutRequest("/api/v1/auth/profile", {
    phone,
  });

// Forgot Password
export const postForgotPassword = async (
  email: string
): Promise<AxiosResponse> =>
  createPostRequestNoAuth("/api/v1/auth/forgot-password", {
    email: email,
  });

// Change Password
export const postChangePassword = async (
  email: string,
  token: string,
  password: string,
  password_confirmation: string
): Promise<AxiosResponse> =>
  createPostRequestNoAuth("/api/v1/auth/reset-password", {
    email: email,
    token: token,
    password: password,
    password_confirmation: password_confirmation,
  });

// Public Register (orang luar, role student)
// Lewat route handler FE (/api/register) yang memegang secret di env server REGISTER_SECRET.
// BE mengatur role = "student" otomatis; response berisi JWT (sama seperti login).
export const postPublicRegister = async (
  secret: string,
  payload: {
    identity_code: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }
): Promise<AxiosResponse> => {
  try {
    const response = await Axios.post("/api/register", { secret, ...payload });
    return response.data;
  } catch (error) {
    if (Axios.isAxiosError(error) && error.response) {
      throw {
        message: `Register failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data?.meta,
      };
    }
    throw error;
  }
};
