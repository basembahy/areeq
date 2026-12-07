import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import {
  getSessionFromRequest,
  isSuperAdminSession,
  timingSafeEqualStr,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

function resolveSqlitePath(): string {
  const rawUrl = process.env.DATABASE_URL || 'file:./areeq.db';
  const cleaned = rawUrl.replace(/^file:/, '');
  if (path.isAbsolute(cleaned)) {
    return cleaned;
  }
  return path.resolve(process.cwd(), 'prisma', cleaned);
}

export async function GET(req: NextRequest) {
  let snapshotPath: string | null = null;

  try {
    const { searchParams } = new URL(req.url);
    const queryKey = searchParams.get('key') || searchParams.get('secret') || '';
    const headerKey =
      req.headers.get('x-backup-key') ||
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
      '';

    const expectedSecret = process.env.DB_BACKUP_SECRET || '';
    const isKeyAuthorized =
      Boolean(expectedSecret) &&
      ((Boolean(queryKey) && timingSafeEqualStr(queryKey, expectedSecret)) ||
        (Boolean(headerKey) && timingSafeEqualStr(headerKey, expectedSecret)));

    const session = getSessionFromRequest(req);
    const isSuperAdmin = isSuperAdminSession(session);

    if (!isKeyAuthorized && !isSuperAdmin) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized. Supply a valid backup secret (x-backup-key header or ?key=...) or sign in as Super Admin.',
        },
        { status: 401 }
      );
    }

    const dbPath = resolveSqlitePath();
    if (!fs.existsSync(dbPath)) {
      return NextResponse.json(
        { success: false, error: 'SQLite database file not found.' },
        { status: 404 }
      );
    }

    // Create an atomic, consistent point-in-time SQLite snapshot using VACUUM INTO
    const tmpName = `areeq-snapshot-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.db`;
    snapshotPath = path.join(os.tmpdir(), tmpName);

    let fileBuffer: Buffer;
    try {
      const escapedSnapshot = snapshotPath.replace(/\\/g, '/').replace(/'/g, "''");
      await prisma.$executeRawUnsafe(`VACUUM INTO '${escapedSnapshot}'`);
      fileBuffer = fs.readFileSync(snapshotPath);
    } catch {
      // Fallback: checkpoint WAL and read directly if VACUUM INTO is restricted
      try {
        await prisma.$executeRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE);');
      } catch {
        // Ignore checkpoint error in non-WAL mode
      }
      fileBuffer = fs.readFileSync(dbPath);
    }

    const stamp = new Date().toISOString().replace(/T/, '_').replace(/:/g, '-').slice(0, 16);
    const filename = `areeq-perfumes-backup_${stamp}.db`;

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.sqlite3',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(fileBuffer.length),
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err: any) {
    console.error('SQLite backup error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to generate SQLite backup.' },
      { status: 500 }
    );
  } finally {
    if (snapshotPath && fs.existsSync(snapshotPath)) {
      try {
        fs.unlinkSync(snapshotPath);
      } catch {
        // ignore cleanup failure
      }
    }
  }
}
