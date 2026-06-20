import type { DeepPartial } from "partial-zod";
import type { AssistantAnswer, AiHardwareResponse } from "@/types/ai";

export function normalizePartialAnswer(
  partial: DeepPartial<AiHardwareResponse>["answer"] | undefined,
): AssistantAnswer | null {
  if (!partial?.title && !partial?.intro) return null;

  const sections = (partial.sections ?? [])
    .filter(
      (section): section is AssistantAnswer["sections"][number] =>
        Boolean(section?.id && section?.heading),
    )
    .map((section) => ({
      id: section.id,
      heading: section.heading,
      body: section.body ?? "",
      bullets: section.bullets?.filter(Boolean) as string[] | undefined,
    }));

  return {
    title: partial.title ?? "",
    intro: partial.intro ?? "",
    sections,
    closingNote: partial.closingNote,
  };
}

export function hasPartialContent(
  partial: DeepPartial<AiHardwareResponse> | null | undefined,
): boolean {
  if (!partial) return false;
  return Boolean(
    partial.answer?.title ||
      partial.answer?.intro ||
      (partial.answer?.sections?.length ?? 0) > 0 ||
      partial.design?.title,
  );
}
