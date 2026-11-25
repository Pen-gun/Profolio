import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output keeps the Docker runtime image small (see Dockerfile).
  output: "standalone",
};

export default nextConfig;
