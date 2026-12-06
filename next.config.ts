import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Images come from the Route API; serving them as-is avoids the native "sharp" optimizer.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "ecommerce.routemisr.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
