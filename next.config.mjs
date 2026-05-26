/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: (process.env.NEXT_PUBLIC_IMAGE_DOMAINS || "images.unsplash.com").split(","),
  },
};

export default nextConfig;
