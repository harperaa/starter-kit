import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

// Entries live in a plain JSON file on local disk.
const DATA_FILE = path.join(process.cwd(), "data", "guestbook.json");

async function readEntries(): Promise<GuestbookEntry[]> {
  let raw: string;
  try {
    raw = await readFile(DATA_FILE, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  return JSON.parse(raw) as GuestbookEntry[];
}

/** All entries, newest first. */
export async function getEntries(): Promise<GuestbookEntry[]> {
  const entries = await readEntries();
  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Writes are chained so two submissions can't overwrite each other.
let writeQueue: Promise<unknown> = Promise.resolve();

export function addEntry(name: string, message: string): Promise<GuestbookEntry> {
  const result = writeQueue.then(async () => {
    const entries = await readEntries();
    const entry: GuestbookEntry = {
      id: randomUUID(),
      name,
      message,
      createdAt: new Date().toISOString(),
    };
    entries.push(entry);

    // Write to a temp file and rename, so a crash can't leave a half-written file.
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
    await writeFile(tempFile, JSON.stringify(entries, null, 2) + "\n", "utf8");
    await rename(tempFile, DATA_FILE);
    return entry;
  });
  writeQueue = result.catch(() => {});
  return result;
}
