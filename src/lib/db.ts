import { PrismaClient } from '@prisma/client';

declare global {
    var prisma: PrismaClient | undefined
}

// Check if PrismaClient is properly imported
if (!PrismaClient) {
    console.error('PrismaClient is not available. Please run "npx prisma generate"');
}

export const db = globalThis.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalThis.prisma = db;

// Debug: Check if otps model is available
if (db && typeof db === 'object') {
    // console.log('Available Prisma models:', Object.keys(db));
    if (!('oTP' in db)) {
        console.error('OTP model not found. Please run "npx prisma generate"');
    }
}
