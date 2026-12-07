import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  timeout: 15_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export interface ApiError {
  message: string;
  status: number | null;
  errors?: Record<string, string[]>;
}

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;

    return {
      message:
        data?.message ??
        (error.response
          ? "Request failed. Please try again."
          : "Network error. Please check your connection."),
      status: error.response?.status ?? null,
      errors: data?.errors,
    };
  }

  return { message: "Something went wrong.", status: null };
}
