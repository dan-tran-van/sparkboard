import type { ChatMessage } from "@/types/chat";
import {
  JSON_DESIGN_REQUIRED_REMINDER,
  JSON_RESPONSE_REMINDER,
  SYSTEM_PROMPT,
} from "./prompts";
import { shouldAllowDesignPreview } from "./sanitize-ai-response";

export const OPENAI_MODEL = "gpt-4o-mini";

export type OpenAIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class OpenAIClientError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "OpenAIClientError";
  }
}

function messageToOpenAI(message: ChatMessage): OpenAIMessage | null {
  if (message.role === "system") {
    return { role: "system", content: message.content };
  }

  if (message.role === "user") {
    return { role: "user", content: message.content };
  }

  if (message.role === "assistant") {
    if (message.structuredAnswer) {
      const { title, intro } = message.structuredAnswer;
      return {
        role: "assistant",
        content: [title, intro].filter(Boolean).join("\n\n"),
      };
    }
    if (message.content) {
      return { role: "assistant", content: message.content };
    }
  }

  return null;
}

export function buildOpenAIMessages(
  history: ChatMessage[],
  userMessage: string,
): OpenAIMessage[] {
  const messages: OpenAIMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
  ];

  for (const message of history) {
    if (message.streamStatus === "streaming") continue;
    const mapped = messageToOpenAI(message);
    if (mapped) messages.push(mapped);
  }

  messages.push({ role: "user", content: userMessage });

  const designRequired = shouldAllowDesignPreview(userMessage, history);
  messages.push({
    role: "system",
    content: designRequired
      ? JSON_DESIGN_REQUIRED_REMINDER
      : JSON_RESPONSE_REMINDER,
  });

  return messages;
}

export async function streamOpenAICompletion(
  apiKey: string,
  messages: OpenAIMessage[],
  signal?: AbortSignal,
): Promise<Response> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages,
      stream: true,
      response_format: { type: "json_object" },
    }),
    signal,
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = (await response.json()) as {
        error?: { message?: string };
      };
      detail = body.error?.message ?? detail;
    } catch {
      // ignore parse errors
    }
    throw new OpenAIClientError(detail, response.status);
  }

  if (!response.body) {
    throw new OpenAIClientError("No response body received from OpenAI.");
  }

  return response;
}

export async function* readOpenAIContentStream(
  response: Response,
): AsyncGenerator<string> {
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;

        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") return;

        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch {
          // skip malformed SSE chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
