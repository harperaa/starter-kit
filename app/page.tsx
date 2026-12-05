import { Suspense } from "react";
import { connection } from "next/server";
import { GuestbookForm } from "./guestbook-form";
import { getEntries } from "./lib/guestbook";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-24 font-sans">
      <header className="flex flex-col gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">Allen Harper</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Hi, I&apos;m Allen. I write code, break it, and then act surprised.
          My debugging process is 10% skill and 90% staring at the screen
          until it feels guilty. This is my corner of the web, so sign the
          guestbook before I refactor it out of existence.
        </p>
      </header>

      <section
        aria-labelledby="guestbook-heading"
        className="flex flex-col gap-6"
      >
        <h2
          id="guestbook-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Guestbook
        </h2>

        <GuestbookForm />

        <Suspense
          fallback={
            <p className="text-zinc-500 dark:text-zinc-400">Loading entries…</p>
          }
        >
          <GuestbookEntries />
        </Suspense>
      </section>
    </main>
  );
}

async function GuestbookEntries() {
  // Read the guestbook on every request instead of once at build time.
  await connection();
  const entries = await getEntries();

  return entries.length === 0 ? (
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
  );
}
