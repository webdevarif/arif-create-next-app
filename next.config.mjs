import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverComponentsExternalPackages: [],
    },
    api: {
        bodyParser: {
            sizeLimit: '10mb',
        },
        responseLimit: '10mb',
    },
    env: {
        // DATABASE
        DATABASE_URL: process.env.DATABASE_URL,

        // NEXTAUTH
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,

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

        // BREVO
        BREVO_API_KEY: process.env.BREVO_API_KEY,
        BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL,
        BREVO_SENDER_NAME: process.env.BREVO_SENDER_NAME,

        // SMTP EMAIL
        SMTP_HOST: process.env.SMTP_HOST,
        SMTP_PORT: process.env.SMTP_PORT,
        SMTP_EMAIL: process.env.SMTP_EMAIL,
        SMTP_PASSWORD: process.env.SMTP_PASSWORD,
        SMTP_SENDER_NAME: process.env.SMTP_SENDER_NAME,
    },
    
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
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
