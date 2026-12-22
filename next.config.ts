import type { NextConfig } from "next";

/**
 * React 19 always renders concurrently with Server Components, so there is no
 * `reactRoot` switch any more. `productionBrowserSourceMaps: false` is the
 * supported form of "no source maps in production".
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  productionBrowserSourceMaps: false,
  images: {
    // 3D fallbacks are rendered as responsive images: AVIF/WebP first, with a
    // fixed size ladder so phones never download desktop-sized art.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  experimental: {
    // Next has no `experimental.optimizer` switch. Barrel-file optimisation is
    // the supported equivalent: it trims unused exports from these packages.
    optimizePackageImports: ["lucide-react", "framer-motion", "@react-three/drei"],
  },
};

export default nextConfig;
