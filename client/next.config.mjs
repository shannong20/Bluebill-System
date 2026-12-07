/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '/api',
  },
  async rewrites() {
    // In local development, proxy `/api/*` to the local Express server so
    // browser requests to `/api/...` don't hit a Next.js 404 HTML page.
    if (process.env.NODE_ENV === 'development') {
      const target = process.env.SERVER_URL || 'http://localhost:5000';
      return [
        {
          source: '/api/:path*',
          destination: `${target.replace(/\/+$/, '')}/api/:path*`,
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
