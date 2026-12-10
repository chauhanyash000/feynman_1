import type { NextConfig } from "next";

const publicHost = process.env.APP_PUBLIC_URL
  ? new URL(process.env.APP_PUBLIC_URL).host
  : undefined;

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // Lets `next dev` accept requests proxied through https://<vm>.exe.xyz
  allowedDevOrigins: publicHost ? [publicHost] : [],
};

export default nextConfig;
