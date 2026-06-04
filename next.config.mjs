/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api-bengkelkoding.dinus.id',
      },
      {
        protocol: 'https',
        hostname: 'bengkod-api.rayhanashlikh.my.id',
      },
      {
        protocol: 'https',
        hostname: 'mahasiswa.dinus.ac.id',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
};

export default nextConfig;
