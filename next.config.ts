import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_BASE_URL: 'https://qmvpn.ru',
    NEXT_PUBLIC_ADMIN_USERNAME: 'admin2',
    NEXT_PUBLIC_ADMIN_PASSWORD: 'admin',
    TRIBUTE_API_TOKEN: process.env.TRIBUTE_API_TOKEN,
    TRIBUTE_WEBHOOK_SECRET: process.env.TRIBUTE_WEBHOOK_SECRET,
    NEXT_PUBLIC_BOT_TOKEN: process.env.NEXT_PUBLIC_BOT_TOKEN
  },
};

export default nextConfig;
