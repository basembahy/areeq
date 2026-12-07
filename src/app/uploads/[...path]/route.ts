import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export async function GET(
  _req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const segments = params.path || [];
    if (segments.length === 0 || segments.some((s) => s.includes('..') || s.includes('\\') || s.includes('/'))) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    const baseDir = path.resolve(process.cwd(), 'public', 'uploads');
    const resolvedFile = path.resolve(baseDir, ...segments);

    if (!resolvedFile.startsWith(baseDir + path.sep)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    if (!fs.existsSync(resolvedFile) || !fs.statSync(resolvedFile).isFile()) {
      return new NextResponse('Not Found', { status: 404 });
    }

    const ext = path.extname(resolvedFile).toLowerCase();
    const contentType = MIME_TYPES[ext];
    if (!contentType) {
      return new NextResponse('Unsupported Media Type', { status: 415 });
    }

    const fileBuffer = fs.readFileSync(resolvedFile);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Upload serve error:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
