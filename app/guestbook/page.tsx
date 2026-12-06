import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getEntries } from "../lib/guestbook";
import { GuestbookForm } from "./guestbook-form";

export const metadata: Metadata = {
  title: "Guestbook | Allen Harper",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function GuestbookPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-24 font-sans">
      <h1 className="text-4xl font-semibold tracking-tight">Guestbook</h1>

      <Suspense
        fallback={
          <p className="text-zinc-500 dark:text-zinc-400">Loading guestbook…</p>
        }
      >
        <Guestbook />
      </Suspense>
    </main>
  );
}

async function Guestbook() {
  // proxy.ts already redirects signed-out visitors; this second check keeps
  // the page private even if the proxy matcher is changed later.
  const { isAuthenticated, redirectToSignIn } = await auth();
  if (!isAuthenticated) return redirectToSignIn();

  const entries = await getEntries();

  return (
    <>
      <GuestbookForm />

      {entries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No entries yet. Be the first to sign.
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 py-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{entry.name}</span>
                <time
                  dateTime={entry.createdAt}
                  className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400"
                >
                  {dateFormat.format(new Date(entry.createdAt))}
                </time>
              </div>
              <p className="whitespace-pre-wrap break-words text-zinc-700 dark:text-zinc-300">
                {entry.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
