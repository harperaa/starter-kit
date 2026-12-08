import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  demo_notes: defineTable({
    text: v.string(),
  }),

  guestbook_entries: defineTable({
    // Clerk identity of the author (tokenIdentifier). Server-side only:
    // never returned to the browser.
    authorId: v.string(),
    // Display name taken from the author's sign-in token when they posted.
    authorName: v.string(),
    message: v.string(),
  }),
});
