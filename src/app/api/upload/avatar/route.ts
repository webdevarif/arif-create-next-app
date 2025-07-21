import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function GET() {
  return NextResponse.json({ message: 'Avatar upload endpoint is working' });
}

export async function POST(request: NextRequest) {
  try {
    console.log('[UPLOAD] Starting file upload...');
    
    const formData = await request.formData();
    console.log('[UPLOAD] FormData received');
    
    const file = formData.get('file') as File;
    console.log('[UPLOAD] File extracted:', file ? { name: file.name, size: file.size, type: file.type } : 'No file');

    if (!file) {
      console.log('[UPLOAD] No file provided');
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      console.log('[UPLOAD] Invalid file type:', file.type);
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      console.log('[UPLOAD] File too large:', file.size);
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 5MB.' },
        { status: 400 }
      );
    }

    console.log('[UPLOAD] File validation passed');

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'avatars');
    console.log('[UPLOAD] Upload directory:', uploadsDir);
    
    if (!existsSync(uploadsDir)) {
      console.log('[UPLOAD] Creating upload directory...');
      await mkdir(uploadsDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `avatar_${timestamp}_${randomString}.${fileExtension}`;
    const filePath = join(uploadsDir, fileName);
    
    console.log('[UPLOAD] File path:', filePath);

    // Convert file to buffer and save
    console.log('[UPLOAD] Converting file to buffer...');
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    console.log('[UPLOAD] Writing file to disk...');
    await writeFile(filePath, buffer);
    console.log('[UPLOAD] File written successfully');

    // Return the public URL
    const publicUrl = `/uploads/avatars/${fileName}`;
    console.log('[UPLOAD] Public URL:', publicUrl);

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: fileName
    });

  } catch (error) {
    console.error('[UPLOAD] Error during upload:', error);
    return NextResponse.json(
      { error: 'Failed to upload file: ' + (error as Error).message },
      { status: 500 }
    );
  }
} 