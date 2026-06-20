import type { AssistantAnswer } from "./ai";
import type { HardwareDesign } from "./design";

export type ChatMessageRole = "user" | "assistant" | "system";

export type StreamStatus = "streaming" | "complete" | "error";

export type ChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string;
  structuredAnswer?: AssistantAnswer;
  design?: HardwareDesign;
  streamStatus?: StreamStatus;
  errorMessage?: string;
  createdAt: string;
};
