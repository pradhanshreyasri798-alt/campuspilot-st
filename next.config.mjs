import { NextConfig } from 'next';

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3', 'pdf-parse'],
  },
} satisfies NextConfig;

export default nextConfig;
