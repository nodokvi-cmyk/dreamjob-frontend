import { ApiError } from "@/services/api";

export function staleMessage(error: unknown): string | null {
  if (error instanceof ApiError && [400, 404, 409].includes(error.status)) {
    return error.message;
  }
  return null;
}
