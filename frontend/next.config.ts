import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'mhjlknaelqtjygxxmycr.supabase.co',
      },
    ],
  },
};

export default nextConfig;
