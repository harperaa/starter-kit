import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Routes that require a signed-in user.
const isPrivateRoute = createRouteMatcher(["/guestbook(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  // Visitors without a valid session are redirected to the sign-in page.
  if (isPrivateRoute(request)) await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
