import type { UserIdentity } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";

// Guestbook functions. Each one implements a row of RULES.md.

const MIN_MESSAGE_LENGTH = 1;
const MAX_MESSAGE_LENGTH = 500;
const MAX_NAME_LENGTH = 50;
const MAX_ENTRIES_SHOWN = 100;
const FALLBACK_NAME = "Anonymous";

/** The only shape an entry may take when it leaves the server. */
const publicEntry = v.object({
  id: v.id("guestbook_entries"),
  name: v.string(),
  message: v.string(),
  isMine: v.boolean(),
});

// ---------------------------------------------------------------------------
// Helpers. Each one checks its own inputs and does not trust its caller.
// ---------------------------------------------------------------------------

/** The caller's verified identity key, or null when signed out. */
async function getViewerId(ctx: QueryCtx | MutationCtx): Promise<string | null> {
  if (!ctx || !ctx.auth) {
    throw new Error("getViewerId: missing Convex context");
  }
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) return null;
  assertIdentityKey(identity.tokenIdentifier, "getViewerId");
  return identity.tokenIdentifier;
}

/** The caller's verified identity. Refuses signed-out callers. */
async function requireUser(ctx: MutationCtx): Promise<UserIdentity> {
  if (!ctx || !ctx.auth) {
    throw new Error("requireUser: missing Convex context");
  }
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) {
    throw new ConvexError("You must be signed in to do that.");
  }
  assertIdentityKey(identity.tokenIdentifier, "requireUser");
  return identity;
}

/** Throws unless `value` is a usable identity key. */
function assertIdentityKey(
  value: unknown,
  caller: string,
): asserts value is string {
  if (typeof caller !== "string" || caller === "") {
    throw new Error("assertIdentityKey: caller name is required");
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${caller}: identity key is missing or empty`);
  }
}

/** Trims the message and enforces the 1–500 character rule. */
function cleanMessage(text: unknown): string {
  if (typeof text !== "string") {
    throw new ConvexError("Message must be text.");
  }
  const message = text.trim();
  // Count whole characters, so an emoji counts as one.
  const length = Array.from(message).length;
  if (length < MIN_MESSAGE_LENGTH) {
    throw new ConvexError("Please enter a message.");
  }
  if (length > MAX_MESSAGE_LENGTH) {
    throw new ConvexError(
      `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    );
  }
  return message;
}

/**
 * Display name from the verified sign-in token. Never an email address, and
 * never anything sent by the browser.
 */
function displayNameFor(identity: UserIdentity): string {
  if (!identity || typeof identity !== "object") {
    throw new Error("displayNameFor: identity is required");
  }
  const candidates: unknown[] = [
    identity.name,
    identity.givenName,
    identity.nickname,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const name = candidate.trim();
    // Skip anything that looks like an email: emails must never be shown.
    if (name === "" || name.includes("@")) continue;
    return Array.from(name).slice(0, MAX_NAME_LENGTH).join("");
  }
  return FALLBACK_NAME;
}

/** Builds the browser-safe view of an entry, field by field. */
function toPublicEntry(
  entry: Doc<"guestbook_entries">,
  viewerId: string | null,
) {
  if (!entry || typeof entry !== "object") {
    throw new Error("toPublicEntry: entry is required");
  }
  if (
    typeof entry.authorId !== "string" ||
    typeof entry.authorName !== "string" ||
    typeof entry.message !== "string"
  ) {
    throw new Error("toPublicEntry: entry is malformed");
  }
  if (viewerId !== null) assertIdentityKey(viewerId, "toPublicEntry");
  return {
    id: entry._id,
    name: entry.authorName,
    message: entry.message,
    isMine: viewerId !== null && entry.authorId === viewerId,
  };
}

// ---------------------------------------------------------------------------
// Public functions
// ---------------------------------------------------------------------------

/** Show the guestbook: anyone, no input, newest first. */
export const list = query({
  args: {},
  returns: v.array(publicEntry),
  handler: async (ctx) => {
    const viewerId = await getViewerId(ctx);
    const entries = await ctx.db
      .query("guestbook_entries")
      .order("desc")
      .take(MAX_ENTRIES_SHOWN);
    return entries.map((entry) => toPublicEntry(entry, viewerId));
  },
});

/** Post an entry: signed-in users only, text of 1–500 characters. */
export const post = mutation({
  args: { text: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await requireUser(ctx);
    const message = cleanMessage(args.text);
    await ctx.db.insert("guestbook_entries", {
      authorId: identity.tokenIdentifier,
      authorName: displayNameFor(identity),
      message,
    });
    return null;
  },
});

/**
 * Delete an entry: signed-in users only, and only the author's own.
 *
 * DEMO ONLY: the ownership check below is switched off, so any signed-in
 * user can delete anyone's entry. This breaks the rule in RULES.md.
 */
export const remove = mutation({
  args: { entryId: v.id("guestbook_entries") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const entry = await ctx.db.get("guestbook_entries", args.entryId);
    // DEMO ONLY: ownership check removed. To restore the rule, keep the
    // result of the line above (`const identity = await requireUser(ctx);`)
    // and replace the `if` below with:
    //   if (entry === null || entry.authorId !== identity.tokenIdentifier) {
    //     throw new ConvexError("You can only delete your own entries.");
    //   }
    if (entry === null) {
      throw new ConvexError("That entry no longer exists.");
    }
    await ctx.db.delete("guestbook_entries", args.entryId);
    return null;
  },
});
