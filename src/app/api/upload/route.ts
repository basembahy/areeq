import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getSessionFromRequest, hasPermission } from '@/lib/auth';

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

function detectImageExtension(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return '.png';
  }
  // GIF: 47 49 46 38
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return '.gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const multiFiles = formData.getAll('files') as File[];
    const singleFiles = formData.getAll('file') as File[];
    const allFiles = [...multiFiles, ...singleFiles].filter((f) => f && f.size > 0);
    const folder = String(formData.get('folder') || 'products');

    if (allFiles.length === 0) {
      return NextResponse.json({ success: false, error: 'No image file provided' }, { status: 400 });
    }

    const validFolders = ['products', 'payments'];
    const targetFolder = validFolders.includes(folder) ? folder : 'products';

    // Only admins may upload to products folder
    if (targetFolder === 'products') {
      const session = getSessionFromRequest(req);
      if (!hasPermission(session, 'products')) {
        return NextResponse.json(
          { success: false, error: 'Forbidden: Admin access required to upload product images' },
          { status: 403 }
        );
      }
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', targetFolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const savedUrls: string[] = [];

    for (const file of allFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, error: 'Image size must not exceed 8 MB' },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const detectedExt = detectImageExtension(buffer);
      if (!detectedExt) {
        return NextResponse.json(
          { success: false, error: 'Only valid JPEG, PNG, WEBP, or GIF images are allowed' },
          { status: 400 }
        );
      }

      const filename = `${targetFolder}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${detectedExt}`;
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      savedUrls.push(`/uploads/${targetFolder}/${filename}`);
    }

    return NextResponse.json({
      success: true,
      url: savedUrls[0],
      urls: savedUrls,
      count: savedUrls.length,
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
