import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { AssistantResponse } from "@/types/api";

/** Calls the real Gemini-backed assistant on the Express server. */
export async function askHarvestAssistant(message: string): Promise<AssistantResponse> {
  const token = await getBackendToken();
  if (!token) {
    throw new ApiRequestError(
      {
        message: "Your session expired. Please sign in again to use the Harvest Assistant.",
        code: "UNAUTHORIZED",
      },
      401,
      "auth",
    );
  }
  return apiRequest<AssistantResponse>("/ai/harvest-assistant", {
    method: "POST",
    token,
    body: { message },
  });
}
