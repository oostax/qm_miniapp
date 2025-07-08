/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_BASE_URL: 'https://qmvpn.ru',
    NEXT_PUBLIC_ADMIN_USERNAME: 'admin2',
    NEXT_PUBLIC_ADMIN_PASSWORD: 'admin'
  },
}

module.exports = nextConfig 