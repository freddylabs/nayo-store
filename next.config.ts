import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90, 95, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        // Product photos uploaded from the owner area (Vercel Blob).
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/products/**",
      },
    ],
  },
  // Uncomment for Vercel Edge/standalone deployments:
  // output: "standalone",
};

export default nextConfig;
