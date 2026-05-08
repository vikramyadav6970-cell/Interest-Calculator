/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { optimizePackageImports: ['lucide-react'] },
  compress: true,
  productionBrowserSourceMaps: true,
};

export default nextConfig;
