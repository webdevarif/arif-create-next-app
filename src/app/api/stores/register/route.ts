import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import https from 'https';
import { generateApiKey } from "@/lib/utils";
import { hashPassword } from "@/lib/auth";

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
    const { url, name, username, password } = await req.json();

    // Validate input
    if (!url || !name || !username || !password) {
      return NextResponse.json(
        { error: { code: 'INVALID_REQUEST', message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    // Check if store already exists
    const existingStore = await db.stores.findFirst({
      where: {
        OR: [
          { url },
          { username }
        ]
      }
    });

    if (existingStore) {
      return NextResponse.json(
        { error: { code: 'STORE_EXISTS', message: 'You have already registered a store. Please contact support to add more stores.' } },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create store
    const store = await db.stores.create({
      data: {
        url,
        name,
        username,
        password: hashedPassword,
        is_verified: false,
        owner_id: 1,
        api_key: generateApiKey(),
        is_active: true
      } as any
    });

    return NextResponse.json({
      id: store.id,
      url: store.url,
      name: store.name,
      username: store.username,
      is_verified: store.is_verified,
      created_at: store.created_at
    });
  } catch (error) {
    console.error('Store registration error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
} 