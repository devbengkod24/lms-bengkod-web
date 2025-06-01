import { AxiosResponse } from "axios";
import {
  createPostRequest,
  createPatchRequest,
  createRequest,
  deleteRequest,
  createRequestNoAuth,
} from "@/app/api/request";
import { EventForm } from "../interface/Event";

export const getAdminAllEvent = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/events`);

export const getEvent = async (id_event: number): Promise<AxiosResponse> =>
  createRequest(`/api/v2/events/${id_event}`);

export const createAdminEvent = async (
  data: EventForm
): Promise<AxiosResponse> => createPostRequest(`/api/v2/events`, data);

export const editAdminEvent = async (
  event_id: number,
  data: EventForm
): Promise<AxiosResponse> =>
  createPatchRequest(`/api/v2/events/${event_id}`, data);

export const deleteAdminEvent = async (
  event_id: number
): Promise<AxiosResponse> => deleteRequest(`/api/v2/events/${event_id}`);

export const getPublicAllEvent = async (): Promise<AxiosResponse> =>
  createRequestNoAuth(`/api/v1/public/events`);
