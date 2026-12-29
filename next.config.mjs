import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "xhmkehdmblzdtldnexqge.supabase.co",
      },
      {
        protocol: "https",
        hostname: "xuggpqrgjwjgmslyjjqg.supabase.co",
      },
    ],
  },
}

export default nextConfig

initOpenNextCloudflareForDev();
