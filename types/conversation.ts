import type { ChatMessage } from "./chat";
import type { HardwareDesign } from "./design";

export type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  latestDesign?: HardwareDesign;
  createdAt: string;
  updatedAt: string;
};
