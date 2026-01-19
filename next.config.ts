import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  async rewrites() {
    return [
      { source: '/:path*', destination: '/index.html' },
    ];
  },
};

export default nextConfig;
