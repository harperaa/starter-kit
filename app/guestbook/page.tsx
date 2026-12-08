import type { Metadata } from "next";
import { Guestbook } from "./guestbook";

export const metadata: Metadata = {
  title: "Guestbook | Allen Harper",
};

// Anyone may read the guestbook (see RULES.md). Posting and deleting are
// restricted by the Convex functions in convex/guestbook.ts.
export default function GuestbookPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-24 font-sans">
      <h1 className="text-4xl font-semibold tracking-tight">Guestbook</h1>
      <Guestbook />
    </main>
  );
}
