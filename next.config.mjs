/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Prevent Turbopack from bundling better-auth's internal kysely dialect files,
  // which have peer-dep conflicts when bundled through the host node_modules.
  serverExternalPackages: ["better-auth"],
}

export default nextConfig
