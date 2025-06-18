import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import https from 'https';
import { generateApiKey } from "@/lib/utils";
import { auth } from "@/lib/auth";

const registerStoreSchema = z.object({
  url: z.string().url(),
  name: z.string().min(3).max(100),
});

// Function to normalize URL to just domain
function normalizeUrl(url: string): string {
  try {
    // Add https:// if protocol is missing
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    // Parse URL
    const parsedUrl = new URL(url);
    
    // Remove www. if present and get just the domain
    const domain = parsedUrl.hostname.replace(/^www\./, '');
    
    // Return just the domain
    return domain;
  } catch (error) {
    throw new Error('Invalid URL format');
  }
}

// Function to fetch website title
async function fetchWebsiteTitle(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const parsedUrl = new URL(url);
      const options = {
        hostname: parsedUrl.hostname,
        port: 443,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        rejectUnauthorized: false
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          const titleMatch = data.match(/<title[^>]*>([^<]+)<\/title>/i);
          const title = titleMatch ? titleMatch[1].trim() : parsedUrl.hostname;
          const timestamp = Date.now().toString().slice(-4);
          resolve(`${title} ${timestamp}`);
        });
      });

      req.on('error', (error) => {
        console.error('Error fetching website title:', error);
        const timestamp = Date.now().toString().slice(-4);
        resolve(`${parsedUrl.hostname} ${timestamp}`);
      });

      req.end();
    } catch (error) {
      console.error('Error in fetchWebsiteTitle:', error);
      const timestamp = Date.now().toString().slice(-4);
      resolve(`${new URL(url).hostname} ${timestamp}`);
    }
  });
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'You must be logged in.' } },
        { status: 401 }
      );
    }

    const { url } = await req.json();
    if (!url) {
      return NextResponse.json(
        { error: { code: 'INVALID_REQUEST', message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const name = new URL(url).hostname.replace(/^www\./, '');

    // Check if store already exists with same URL
    const existingStoreByUrl = await db.stores.findFirst({ where: { url } });
    if (existingStoreByUrl) {
      return NextResponse.json(
        { error: { code: 'STORE_EXISTS', message: 'A store with this URL has already been registered.' } },
        { status: 400 }
      );
    }

    // Check if user already has a store
    const existingStoreByOwner = await db.stores.findFirst({ 
      where: { 
        owner_id: Number(session.user.id)
      } 
    });
    if (existingStoreByOwner) {
      return NextResponse.json(
        { error: { code: 'STORE_EXISTS', message: 'You already have a store registered.' } },
        { status: 400 }
      );
    }

    const store = await db.stores.create({
      data: {
        url,
        name,
        is_verified: false,
        owner_id: Number(session.user.id),
        api_key: generateApiKey(),
        is_active: true
      }
    });

    return NextResponse.json({
      id: store.id,
      url: store.url,
      name: store.name,
      is_verified: store.is_verified,
      created_at: store.created_at
    });
  } catch (error: any) {
    console.error('Store registration error:', error);
    
    // Handle Prisma unique constraint errors
    if (error.code === 'P2002') {
      if (error.meta?.target?.includes('url')) {
        return NextResponse.json(
          { error: { code: 'URL_EXISTS', message: 'This URL is already registered.' } },
          { status: 400 }
        );
      }
    }
    
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
} 