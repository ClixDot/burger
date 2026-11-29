/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  transpilePackages: ['three'],
  outputFileTracingRoot: process.cwd(),
};
export default nextConfig;
