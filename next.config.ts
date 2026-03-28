import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Allow up to 3 photos at ~3MB each plus form fields
      bodySizeLimit: '12mb',
    },
  },
};

export default nextConfig;
