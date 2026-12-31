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
