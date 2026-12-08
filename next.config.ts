import type { NextConfig } from "next";

// Sent on every response. No Content-Security-Policy yet.
const securityHeaders = [
  // Never allow the site to be shown inside a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Browsers must use the declared content type, not guess one.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only our origin, never the full URL.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Turn off browser features the site doesn't use, for us and any frames.
  {
    key: "Permissions-Policy",
    value: [
      "accelerometer=()",
      "browsing-topics=()",
      "camera=()",
      "display-capture=()",
      "geolocation=()",
      "gyroscope=()",
      "magnetometer=()",
      "microphone=()",
      "payment=()",
      "usb=()",
    ].join(", "),
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
