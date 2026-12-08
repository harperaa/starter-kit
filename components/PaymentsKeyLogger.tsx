"use client";

import { useEffect } from "react";

/** Logs NEXT_PUBLIC_PAYMENTS_KEY to the browser console. Renders nothing. */
export default function PaymentsKeyLogger() {
  useEffect(() => {
    console.log(
      "NEXT_PUBLIC_PAYMENTS_KEY:",
      process.env.NEXT_PUBLIC_PAYMENTS_KEY,
    );
  }, []);

  return null;
}
