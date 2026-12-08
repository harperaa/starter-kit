import Link from "next/link";
import PaymentsKeyLogger from "@/components/PaymentsKeyLogger";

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
        <p className="text-zinc-600 dark:text-zinc-400">
          <Link
            href="/guestbook"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign the guestbook
          </Link>{" "}
          (anyone can read it; log in to leave a message).
        </p>
      </header>
      <PaymentsKeyLogger />
    </main>
  );
}
