import { z } from "zod";

export const designBlockTypeSchema = z.enum([
  "input",
  "controller",
  "output",
  "power",
  "mechanical",
  "other",
]);

export const designBlockSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: designBlockTypeSchema,
  description: z.string(),
});

export const designConnectionSchema = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
});

export const hardwareDesignSchema = z.object({
  title: z.string(),
  summary: z.string(),
  blocks: z.array(designBlockSchema),
  connections: z.array(designConnectionSchema),
  components: z.array(
    z.object({
      name: z.string(),
      purpose: z.string(),
      beginnerNote: z.string().optional(),
    }),
  ),
  assumptions: z.array(z.string()),
  nextSteps: z.array(z.string()),
});

export const assistantAnswerSectionSchema = z.object({
  id: z.string(),
  heading: z.string(),
  body: z.string(),
  bullets: z.array(z.string()).optional(),
});

export const assistantAnswerSchema = z.object({
  title: z.string(),
  intro: z.string(),
  sections: z.array(assistantAnswerSectionSchema),
  closingNote: z.string().optional(),
});

export const aiHardwareResponseSchema = z.object({
  answer: assistantAnswerSchema,
  design: hardwareDesignSchema.optional(),
});
