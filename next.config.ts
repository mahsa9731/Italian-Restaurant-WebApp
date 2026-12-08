import type { NextConfig } from "next";

const isVercelBuild = process.env.FORNO_VERCEL_BUILD === "1";

const config: NextConfig = {
  ...(isVercelBuild
    ? { pageExtensions: ["vercel.ts", "ts", "tsx"] }
    : { output: "export" }),
  devIndicators: false,
  images: { unoptimized: true },
};

export default config;
