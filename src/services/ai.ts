import { getBackendToken } from "@/lib/auth-utils";
import { apiRequest } from "@/services/api";
import type { AssistantResponse } from "@/types/api";

/** Calls the real Gemini-backed assistant on the Express server. */
export async function askHarvestAssistant(message: string): Promise<AssistantResponse> {
  const token = await getBackendToken();
  return apiRequest<AssistantResponse>("/ai/harvest-assistant", {
    method: "POST",
    token: token ?? undefined,
    body: { message },
  });
}
