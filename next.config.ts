import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "mammoth", "pdf-parse"],
};

export default nextConfig;
