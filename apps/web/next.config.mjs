/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@geobiz/domain', '@geobiz/contracts', '@geobiz/data-access'],
  // Lint dijalankan terpisah dari root (npm run lint) agar aturan batas modul konsisten.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
