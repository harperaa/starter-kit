import { clerkMiddleware } from "@clerk/nextjs/server";

// No route is private at this layer: anyone may read the guestbook (see
// RULES.md). Posting and deleting are restricted inside the Convex functions
// in convex/guestbook.ts.
export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
