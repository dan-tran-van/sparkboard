import type { Conversation } from "@/types/conversation";
import { getDb } from "./indexed-db";

export function truncateTitle(text: string, maxLength = 48): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}…`;
}

export async function createConversation(): Promise<Conversation> {
  const now = new Date().toISOString();
  const conversation: Conversation = {
    id: crypto.randomUUID(),
    title: "New conversation",
    messages: [],
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  await db.put("conversations", conversation);
  return conversation;
}

export async function listConversations(): Promise<Conversation[]> {
  const db = await getDb();
  const conversations = await db.getAll("conversations");
  return conversations.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getConversation(
  id: string,
): Promise<Conversation | undefined> {
  const db = await getDb();
  return db.get("conversations", id);
}

export async function updateConversation(
  conversation: Conversation,
): Promise<Conversation> {
  const updated: Conversation = {
    ...conversation,
    updatedAt: new Date().toISOString(),
  };
  const db = await getDb();
  await db.put("conversations", updated);
  return updated;
}

export async function deleteConversation(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("conversations", id);
}
