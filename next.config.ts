import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Serve images directly from Supabase's public CDN (avoids NAT64/DNS64
    // local-IP errors in Next.js's optimizer without enabling dangerouslyAllowLocalIP).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
