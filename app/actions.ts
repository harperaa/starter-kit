"use server";

import { revalidatePath } from "next/cache";
import { addEntry } from "./lib/guestbook";

const MAX_NAME_LENGTH = 50;
const MAX_MESSAGE_LENGTH = 500;

export type GuestbookFormState = {
  error: string | null;
  // Echoed back on error so the visitor doesn't lose what they typed.
  name: string;
  message: string;
};

export async function signGuestbook(
  _prevState: GuestbookFormState,
  formData: FormData,
): Promise<GuestbookFormState> {
  const rawName = formData.get("name");
  const rawMessage = formData.get("message");
  const name = typeof rawName === "string" ? rawName.trim() : "";
  const message = typeof rawMessage === "string" ? rawMessage.trim() : "";

  const fail = (error: string): GuestbookFormState => ({
    error,
    name: name.slice(0, MAX_NAME_LENGTH),
    message: message.slice(0, MAX_MESSAGE_LENGTH),
  });

  if (!name) return fail("Please enter your name.");
  if (!message) return fail("Please enter a message.");
  if (name.length > MAX_NAME_LENGTH) {
    return fail(`Name must be ${MAX_NAME_LENGTH} characters or fewer.`);
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return fail(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  }

  try {
    await addEntry(name, message);
  } catch (error) {
    console.error("Failed to save guestbook entry", error);
    return fail("Something went wrong saving your entry. Please try again.");
  }

  revalidatePath("/");
  return { error: null, name: "", message: "" };
}
