import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["[::1]", "127.0.0.1", "localhost"],
};

export default nextConfig;
