import {
  ClerkProvider,
  Show,
  SignInButton,
  SignOutButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const secondaryButton =
  "cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
const primaryButton =
  "cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

export const metadata: Metadata = {
  title: "Allen Harper",
  description: "Allen Harper's home page and guestbook.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <nav className="mx-auto flex w-full max-w-2xl items-center justify-end gap-3 px-6 pt-6 font-sans text-sm">
            <Link href="/" className="font-medium hover:underline">
              Home
            </Link>
            <Link
              href="/guestbook"
              className="mr-auto font-medium hover:underline"
            >
              Guestbook
            </Link>
            <Suspense>
              <Show when="signed-out">
                <SignInButton>
                  <button className={secondaryButton}>Log in</button>
                </SignInButton>
                <SignUpButton>
                  <button className={primaryButton}>Sign up</button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <SignOutButton>
                  <button className={secondaryButton}>Log out</button>
                </SignOutButton>
                <UserButton />
              </Show>
            </Suspense>
          </nav>
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
