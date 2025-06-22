import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    env: {
        // DATABASE
        DATABASE_URL: process.env.DATABASE_URL,

        // NEXTAUTH
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,

        // AUTH_GOOGLE
        AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
        AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,

        // AUTH_GITHUB
        AUTH_GITHUB_ID: process.env.AUTH_GITHUB_ID,
        AUTH_GITHUB_SECRET: process.env.AUTH_GITHUB_SECRET,
        
        // BDCOURIER
        BDCOURIER_API_KEY: process.env.BDCOURIER_API_KEY,
        OPENROUTER_DEEPSEEK_API_KEY: process.env.OPENROUTER_DEEPSEEK_API_KEY,

        // STEADFAST COURIER
        STEADFAST_COURIER_BASE_URL: process.env.STEADFAST_COURIER_BASE_URL,
        STEADFAST_COURIER_API_KEY: process.env.STEADFAST_COURIER_API_KEY,
        STEADFAST_COURIER_SECRET_KEY: process.env.STEADFAST_COURIER_SECRET_KEY,

        // BULKSMSBD
        BULKSMS_API_KEY: process.env.BULKSMS_API_KEY,
        BULKSMS_SENDER_ID: process.env.BULKSMS_SENDER_ID,
    },
    experimental: {
        turbo: {
            rules: {
                // Optimize SVG handling
                '*.svg': {
                    loaders: ['@svgr/webpack'],
                    as: '*.js',
                },
            },
        },
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'bdcourier.com',
                port: '',
                pathname: '/c-logo/**',
            },
        ],
    },
    async headers() {
        return [
            {
                // matching all API routes
                source: "/api/:path*",
                headers: [
                    { key: "Access-Control-Allow-Credentials", value: "true" },
                    { key: "Access-Control-Allow-Origin", value: "*" }, // your WordPress site
                    { key: "Access-Control-Allow-Methods", value: "GET,DELETE,PATCH,POST,PUT,OPTIONS" },
                    { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-API-Key" },
                ]
            }
        ]
    },
};

export default withNextIntl(nextConfig);
