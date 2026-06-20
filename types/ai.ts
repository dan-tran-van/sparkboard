import type { HardwareDesign } from "./design";

export type AssistantAnswerSection = {
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
};

export type AssistantAnswer = {
  title: string;
  intro: string;
  sections: AssistantAnswerSection[];
  closingNote?: string;
};

export type AiHardwareResponse = {
  answer: AssistantAnswer;
  design?: HardwareDesign;
};
