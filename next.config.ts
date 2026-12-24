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
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Other sites only ever see "nayo.market", never the page or anything after it.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      // This address carries a private sign-in link, so it is not shared at all.
      { source: "/account/pin", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
  // Uncomment for Vercel Edge/standalone deployments:
  // output: "standalone",
};

export default nextConfig;
