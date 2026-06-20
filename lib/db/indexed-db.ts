import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Conversation } from "@/types/conversation";

interface SparkboardDB extends DBSchema {
  conversations: {
    key: string;
    value: Conversation;
  };
}

const DB_NAME = "sparkboard";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<SparkboardDB>> | null = null;

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<SparkboardDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("conversations")) {
          db.createObjectStore("conversations", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}
