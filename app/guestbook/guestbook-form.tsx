"use client";

import { useActionState } from "react";
import { signGuestbook, type GuestbookFormState } from "../actions";

const initialState: GuestbookFormState = { error: null, name: "", message: "" };

const fieldClass =
  "rounded-md border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:focus:border-zinc-400";

export function GuestbookForm() {
  const [state, formAction, pending] = useActionState(
    signGuestbook,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="guestbook-name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="guestbook-name"
          name="name"
          type="text"
          required
          maxLength={50}
          defaultValue={state.name}
          autoComplete="name"
          className={fieldClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="guestbook-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="guestbook-message"
          name="message"
          required
          maxLength={500}
          rows={3}
          defaultValue={state.message}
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
          {state.error}
        </p>
      </div>
    </form>
  );
}
