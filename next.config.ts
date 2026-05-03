import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "a.storyblok.com", pathname: "/**" },
      { protocol: "https", hostname: "img2.storyblok.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
