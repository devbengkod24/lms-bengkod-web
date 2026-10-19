import Axios, { AxiosResponse } from "axios";
import { LoginResponse } from "../component/types/auth";
import Cookies from "js-cookie";
import { createPostRequestNoAuth, createPutRequest } from "./request";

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
  } finally {
    const cookies = [
      "access_token",
      "user_role",
      "current_classroom_id",
      "class_category_id",
      "token_enroll",
    ];
    for (const name of cookies) {
      Cookies.remove(name);
      Cookies.remove(name, { path: "/" });
    }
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
// Secret dibaca dari env var NEXT_PUBLIC_REGISTER_SECRET di FE.
// BE mengatur role = "student" otomatis; response berisi JWT (sama seperti login).
export const postPublicRegister = async (
  payload: {
    identity_code: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }
): Promise<AxiosResponse> => {
  const registerSecret = process.env.NEXT_PUBLIC_REGISTER_SECRET;
  if (!registerSecret) {
    throw new Error(
      "NEXT_PUBLIC_REGISTER_SECRET belum dikonfigurasi. Hubungi admin."
    );
  }
  return createPostRequestNoAuth(
    `/api/v3/auth/${registerSecret}/register`,
    payload
  );
};
