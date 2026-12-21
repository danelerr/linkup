import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // D-035: the directory is about organizations of any kind, not only startups.
  async redirects() {
    return [
      { source: "/startups", destination: "/organizaciones", permanent: true },
      {
        source: "/startups/:slug",
        destination: "/organizaciones/:slug",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
