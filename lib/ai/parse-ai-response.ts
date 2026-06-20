import type { AiHardwareResponse } from "@/types/ai";
import { aiHardwareResponseSchema } from "./schemas";

export type ParseAiResponseResult =
  | { ok: true; data: AiHardwareResponse }
  | { ok: false; error: string };

export function parseAiResponse(raw: string): ParseAiResponseResult {
  try {
    const json = JSON.parse(raw) as unknown;
    const data = aiHardwareResponseSchema.parse(json);
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error:
        "I had trouble formatting my response. Please try again.",
    };
  }
}
