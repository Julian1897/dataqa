/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js'],
  },
  images: {
    domains: ['avatars.githubusercontent.com', 'images.unsplash.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${process.env.DEEPSEEK_API_BASE_URL || 'https://api.deepseek.com/v1'}/:path*`,
      },
    ];
  },
}

module.exports = nextConfig