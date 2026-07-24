import Axios, { AxiosResponse } from "axios";
import { cookies } from "next/headers";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

export const createServerRequest = async (url: string): Promise<any> => {
  const cookieStore = await cookies();
  const access_token = cookieStore.get("access_token")?.value;
  if (!access_token) {
    throw new Error("Access token not found");
  }
  try {
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const response: AxiosResponse = await Axios.get(`${API_URL}${url}`, config);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw {
        message: `API Request for ${url} failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data?.meta ?? error.response.data,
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