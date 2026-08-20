import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    // Served when a navigation request fails and the page isn't cached
    document: "/offline",
  },
  workboxOptions: {
    runtimeCaching: [
      // Better Auth and all API routes must always go to the network — never cached
      {
        urlPattern: /\/api\//,
        handler: "NetworkOnly",
      },
      // Google Fonts (stylesheet + actual font files)
      {
        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "google-fonts",
          expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
        },
      },
      // Images
      {
        urlPattern: /\.(?:png|jpg|jpeg|gif|webp|ico|svg)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "images",
          expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
        },
      },
      // Static JS and CSS (Next.js chunks, styles)
      {
        urlPattern: /\.(?:js|css)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "static-assets",
          expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
        },
      },
    ],
  },
});

// Prevent Turbopack from bundling better-auth's internal kysely dialect files,
// which have peer-dep conflicts when bundled through the host node_modules.
const nextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["better-auth"],
  // next-pwa adds a webpack config; this empty field tells Next.js 16 we're aware and
  // still want Turbopack for local dev (PWA is disabled in dev anyway).
  turbopack: {},
};

export default withPWA(nextConfig);
