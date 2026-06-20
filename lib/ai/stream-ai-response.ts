import { streamParse } from "partial-zod";
import type { DeepPartial } from "partial-zod";
import type { AiHardwareResponse } from "@/types/ai";
import {
  buildOpenAIMessages,
  readOpenAIContentStream,
  streamOpenAICompletion,
} from "./openai-client";
import { parseAiResponse } from "./parse-ai-response";
import {
  sanitizeAiResponse,
  shouldAllowDesignPreview,
} from "./sanitize-ai-response";
import { aiHardwareResponseSchema } from "./schemas";
import type { ChatMessage } from "@/types/chat";
import { normalizePartialDesign } from "@/lib/diagram/hardware-design-to-flow";

export type StreamAiYield = {
  partial: DeepPartial<AiHardwareResponse> | null;
  fullText: string;
  isComplete: boolean;
  parsed?: AiHardwareResponse;
  error?: string;
};

export async function* streamAiHardwareResponse(options: {
  apiKey: string;
  history: ChatMessage[];
  userMessage: string;
  signal?: AbortSignal;
}): AsyncGenerator<StreamAiYield> {
  const messages = buildOpenAIMessages(options.history, options.userMessage);
  const response = await streamOpenAICompletion(
    options.apiKey,
    messages,
    options.signal,
  );

  let fullText = "";
  let lastPartial: DeepPartial<AiHardwareResponse> | null = null;

  async function* contentChunks() {
    for await (const chunk of readOpenAIContentStream(response)) {
      fullText += chunk;
      yield chunk;
    }
  }

  for await (const partial of streamParse(
    contentChunks(),
    aiHardwareResponseSchema,
  )) {
    lastPartial = partial;
    yield { partial, fullText, isComplete: false };
  }

  const result = parseAiResponse(fullText);
  if (!result.ok) {
    if (process.env.NODE_ENV === "development") {
      console.error("Failed to parse AI response:", fullText);
    }
    yield {
      partial: null,
      fullText,
      isComplete: true,
      error: result.error,
    };
    return;
  }

  let parsed = sanitizeAiResponse(
    result.data,
    options.userMessage,
    options.history,
  );

  if (
    shouldAllowDesignPreview(options.userMessage, options.history) &&
    !parsed.design
  ) {
    const recovered =
      normalizePartialDesign(result.data.design) ??
      normalizePartialDesign(lastPartial?.design);
    if (recovered) {
      parsed = { ...parsed, design: recovered };
    }
  }

  yield {
    partial: parsed,
    fullText,
    isComplete: true,
    parsed,
  };
}
