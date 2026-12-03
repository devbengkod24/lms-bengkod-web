import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  outputFileTracingRoot: path.join(__dirname),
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
        protocol: 'https',
        hostname: 'simpeg.dinus.ac.id',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
      {
        protocol: 'https',
        hostname: 'api-lms.jong.my.id',
      },
      {
        protocol: 'https',
        hostname: '**.r2.dev',
      },
      // Dynamically parse NEXT_PUBLIC_IMAGE_DOMAINS env var (comma-separated list)
      // Tanpa skema dianggap https; pakai http://host[:port] untuk domain yang hanya melayani http.
      // Example: bengkod-api.rayhanashlikh.my.id,mahasiswa.dinus.ac.id,http://127.0.0.1:8000
      ...(process.env.NEXT_PUBLIC_IMAGE_DOMAINS || '')
        .split(',')
        .map((domain) => domain.trim())
        .filter(Boolean)
        .map((entry) => {
          if (!entry.includes('://')) return { protocol: 'https', hostname: entry };
          const url = new URL(entry);
          return { protocol: url.protocol.replace(':', ''), hostname: url.hostname, ...(url.port ? { port: url.port } : {}) };
        }),
      ...(() => {
        const alumniApi = process.env.ALUMNI_API_URL;
        if (!alumniApi) return [];
        try {
          const url = new URL(alumniApi);
          return [{ protocol: url.protocol.replace(':', ''), hostname: url.hostname, ...(url.port ? { port: url.port } : {}) }];
        } catch {
          return [];
        }
      })(),
    ],
  },
};

export default nextConfig;