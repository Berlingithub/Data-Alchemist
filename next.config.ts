import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Avoid build failures due to global/ancestor lockfile causing ESLint CLI mismatch
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
