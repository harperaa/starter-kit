"use client";

import { SignInButton } from "@clerk/nextjs";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useConvexAuth,
  useMutation,
  useQuery,
} from "convex/react";
import { ConvexError } from "convex/values";
import { useState, type FormEvent } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const MAX_MESSAGE_LENGTH = 500;

const fieldClass =
  "rounded-md border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:focus:border-zinc-400";

/** The server's own message when it refused the request, else a generic one. */
function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ConvexError && typeof error.data === "string") {
    return error.data;
  }
  return fallback;
}

export function Guestbook() {
  return (
    <>
      <AuthLoading>
        <p className="text-zinc-500 dark:text-zinc-400">Checking sign-in…</p>
      </AuthLoading>
      <Unauthenticated>
        <p className="text-zinc-600 dark:text-zinc-400">
          <SignInButton>
            <button className="cursor-pointer font-medium text-foreground underline underline-offset-4">
              Log in
            </button>
          </SignInButton>{" "}
          to sign the guestbook.
        </p>
      </Unauthenticated>
      <Authenticated>
        <GuestbookForm />
      </Authenticated>

      <GuestbookEntries />
    </>
  );
}

function GuestbookForm() {
  const post = useMutation(api.guestbook.post);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await post({ text });
      setText("");
    } catch (caught) {
      setError(
        errorMessage(
          caught,
          "Something went wrong saving your entry. Please try again.",
        ),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="guestbook-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="guestbook-message"
          name="message"
          required
          maxLength={MAX_MESSAGE_LENGTH}
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={fieldClass}
        />
      </div>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
        >
          {pending ? "Signing…" : "Sign guestbook"}
        </button>
        <p aria-live="polite" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      </div>
    </form>
  );
}

function GuestbookEntries() {
  const entries = useQuery(api.guestbook.list);
  const remove = useMutation(api.guestbook.remove);
  const { isAuthenticated } = useConvexAuth();
  const [deletingId, setDeletingId] = useState<Id<"guestbook_entries"> | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(entryId: Id<"guestbook_entries">) {
    setDeletingId(entryId);
    setError(null);
    try {
      await remove({ entryId });
    } catch (caught) {
      setError(
        errorMessage(caught, "Something went wrong deleting that entry."),
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (entries === undefined) {
    return (
      <p className="text-zinc-500 dark:text-zinc-400">Loading guestbook…</p>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No entries yet. Be the first to sign.
      </div>
    );
  }

  return (
    <>
      <p aria-live="polite" className="text-sm text-red-600 dark:text-red-400">
        {error}
      </p>
      <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-1 py-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-medium">{entry.name}</span>
              {/* DEMO ONLY: was `entry.isMine &&`, so only your own entries
                  had a Delete button. */}
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  disabled={deletingId === entry.id}
                  className="shrink-0 cursor-pointer text-sm text-zinc-500 underline underline-offset-4 hover:text-red-600 disabled:opacity-60 dark:text-zinc-400 dark:hover:text-red-400"
                >
                  {deletingId === entry.id ? "Deleting…" : "Delete"}
                </button>
              )}
            </div>
            <p className="whitespace-pre-wrap break-words text-zinc-700 dark:text-zinc-300">
              {entry.message}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
