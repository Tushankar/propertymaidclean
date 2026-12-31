import type { NextConfig } from "next";

const COUNTIES = [
  "london",
  "essex",
  "hertfordshire",
  "bedfordshire",
  "buckinghamshire",
  "berkshire",
  "cambridgeshire",
  "northamptonshire",
  "oxfordshire",
] as const;

const nextConfig: NextConfig = {
  experimental: {
    // Admin saves can carry uploaded photos.
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Towns added in the admin get /cleaning-<slug>, served by app/area/[slug].
  async rewrites() {
    return [{ source: "/cleaning-:slug", destination: "/area/:slug" }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "threebestrated.co.uk",
        pathname: "/awards/**",
      },
    ],
  },
  async redirects() {
    return [
      ...COUNTIES.map((county) => ({
        source: `/locations/${county}`,
        destination: `/cleaning-${county}`,
        permanent: true,
      })),
      {
        source: "/prices",
        destination: "/pricing",
        permanent: true,
      },
      {
        source: "/quote",
        destination: "/get-quote",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
