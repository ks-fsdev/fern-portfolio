import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the compiler's memory use in check on machines with little free RAM.
  // Skipped on Vercel, whose build machines have plenty.
  ...(process.env.VERCEL
    ? {}
    : { experimental: { turbopackMemoryLimit: 2 * 1024 * 1024 * 1024 } }), // 2 GB
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
