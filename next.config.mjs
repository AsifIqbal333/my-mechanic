import nextPWA from "next-pwa";

const withPWA = nextPWA({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = withPWA({
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-3946211adc254760a28a93fe459840ec.r2.dev",
        pathname: "**",
      },
      // Add these new patterns for local and production images
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "*.mymechanic.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "mymechanic.com",
        pathname: "/images/**",
      },
    ],
    // Enable image optimization in all environments
    unoptimized: false,
    // Add content security policy for images
    contentDispositionType: "inline",
    contentSecurityPolicy:
      "default-src 'self'; img-src 'self' data: https://*.r2.dev;",
  },
  // Add this experimental flag for better middleware/image handling
  experimental: {
    // middlewarePreflight: true,
    optimizeCss: false,
  },

  async headers() {
    return [
      {
        source: "/find-your-size",
        headers: [
          {
            key: "X-Frame-Options",
            value: "ALLOWALL",
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors *",
          },
        ],
      },
      // Add security headers for all routes
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  // Add this to handle public folder assets correctly
  publicRuntimeConfig: {
    staticFolder: "/public",
  },
});

export default nextConfig;
