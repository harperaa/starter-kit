import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-24 font-sans">
      <header className="flex flex-col gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">Allen Harper</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Hi, I&apos;m Allen, and this is my corner of the web. I build things
          with code and share what I learn along the way.
        </p>
        <p className="text-zinc-600 dark:text-zinc-400">
          <Link
            href="/guestbook"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign the guestbook
          </Link>{" "}
          (members only, so log in first).
        </p>
      </header>
    </main>
  );
}
