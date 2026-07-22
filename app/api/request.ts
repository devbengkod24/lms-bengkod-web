// "use server";
"use client";
import Axios, { AxiosResponse, AxiosRequestConfig, ResponseType } from "axios";
import { cookies } from "next/headers";
import Cookies from "js-cookie";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// Request
// Access Token + URL
export const createRequest = async (url: string): Promise<AxiosResponse> => {
  const access_token = Cookies.get("access_token");
  console.log("DEBUG createRequest:", { url, hasToken: !!access_token, allCookies: Cookies.get() });
  // const access_token = cookies().get("access_token")?.value ?? "";
  if (!access_token) {
    throw new Error("Access token not found");
  }
  try {
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.get(`${API_URL}${url}`, config);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
    // return error.response;
    // throw new Error(`API Request for ${url} failed`);
  }
};

export const createRequestDownload = async (
  url: string,
  config: AxiosRequestConfig = {}
): Promise<AxiosResponse> => {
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
    throw new Error(`API Request for ${url} failed`);
  }
};

// post request
export const createPostRequest = async (
  url: string,
  data?: Record<string, any> | FormData
): Promise<AxiosResponse> => {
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
    if (error.response) {
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
  }
};

// Update - put
export const createPutRequest = async (
  url: string,
  data: any,
  access_token?: string
): Promise<AxiosResponse> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.put(
      `${API_URL}${url}`,
      data,
      config
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
  }
};

// Update - patch
export const createPatchRequest = async (
  url: string,
  data: any,
  access_token?: string
): Promise<AxiosResponse> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.patch(
      `${API_URL}${url}`,
      data,
      config
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
  }
};

// Delete
export const deleteRequest = async (url: string): Promise<AxiosResponse> => {
  try {
    const access_token = Cookies.get("access_token");
    // const access_token = cookies().get("access_token")?.value ?? "";
    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };
    const response: AxiosResponse = await Axios.delete(
      `${API_URL}${url}`,
      config
    );
    return response.data;
  } catch (error) {
    throw new Error(`API POST Request for ${url} failed: ${error.message}`);
  }
};

// No Auth
export const createRequestNoAuth = async (
  url: string
): Promise<AxiosResponse> => {
  try {
    const response: AxiosResponse = await Axios.get(`${API_URL}${url}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
  }
};

// Post No Auth
export const createPostRequestNoAuth = async (
  url: string,
  data?: Record<string, any> | FormData
): Promise<AxiosResponse> => {
  try {
    const response: AxiosResponse = await Axios.post(`${API_URL}${url}`, data);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to ${url}`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
      throw {
        message: `Error setting up API Request to ${url}: ${error.message}`,
      };
    }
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
    if (error.response) {
      throw {
        message: `File upload failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      throw {
        message: `No response received for file upload`,
        request: error.request,
      };
    } else {
      throw {
        message: `Error setting up file upload: ${error.message}`,
      };
    }
  }
};
