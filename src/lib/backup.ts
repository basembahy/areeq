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

function resolveSqlitePath(): string {
  const rawUrl = process.env.DATABASE_URL || 'file:./areeq.db';
  const cleaned = rawUrl.replace(/^file:/, '');
  if (path.isAbsolute(cleaned)) {
    return cleaned;
  }
  return path.resolve(process.cwd(), 'prisma', cleaned);
}

function renderBrowserKeyPromptHtml(invalidAttempt: boolean): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AREEQ — SQLite Database Backup</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #070606; color: #F5EFE6; font-family: system-ui, -apple-system, sans-serif; padding: 24px; }
    .card { width: 100%; max-width: 440px; background: #12100E; border: 1px solid rgba(212,168,83,.28); border-radius: 10px; padding: 32px; box-sizing: border-box; }
    h1 { margin: 0 0 8px; font-size: 22px; color: #F5EFE6; font-weight: 600; }
    p { margin: 0 0 20px; font-size: 13px; color: #A89A87; line-height: 1.5; }
    .err { margin: 0 0 16px; padding: 10px 12px; border-radius: 6px; background: rgba(153,27,27,.28); border: 1px solid rgba(239,68,68,.4); color: #FECACA; font-size: 12px; }
    label { display: block; font-size: 12px; color: #A89A87; margin-bottom: 6px; }
    input { width: 100%; box-sizing: border-box; padding: 11px 12px; border-radius: 6px; border: 1px solid rgba(212,168,83,.28); background: #070606; color: #F5EFE6; font-size: 13px; font-family: ui-monospace, monospace; margin-bottom: 14px; }
    input:focus { outline: none; border-color: #D4A853; }
    button { width: 100%; padding: 12px; border: 0; border-radius: 6px; background: linear-gradient(135deg, #b88a34, #dfc078, #b5842e); color: #070606; font-weight: 600; font-size: 14px; cursor: pointer; }
    button:hover { filter: brightness(1.06); }
  </style>
</head>
<body>
  <form class="card" method="GET" action="/api/admin/backup">
    <h1>AREEQ Database Backup</h1>
    <p>Enter your secret backup key to download a consistent SQLite (.db) snapshot directly in your browser.</p>
    ${invalidAttempt ? '<div class="err">Invalid backup key. Please check your DB_BACKUP_SECRET and try again.</div>' : ''}
    <label for="key">Secret Backup Key</label>
    <input id="key" name="key" type="password" required autocomplete="off" placeholder="Enter DB_BACKUP_SECRET" />
    <button type="submit">Download SQLite Backup (.db)</button>
  </form>
</body>
</html>`;
}

export async function handleBackupDownload(
  req: NextRequest,
  pathKey?: string
): Promise<NextResponse> {
  let snapshotPath: string | null = null;

  try {
    const { searchParams } = new URL(req.url);
    const queryKey =
      searchParams.get('key') ||
      searchParams.get('secret') ||
      searchParams.get('token') ||
      '';
    const headerKey =
      req.headers.get('x-backup-key') ||
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
      '';

    const candidateKeys = [pathKey || '', queryKey, headerKey].filter(Boolean);
    const expectedSecret = process.env.DB_BACKUP_SECRET || '';

    const isKeyAuthorized =
      Boolean(expectedSecret) &&
      candidateKeys.some((k) => timingSafeEqualStr(k, expectedSecret));

    const session = getSessionFromRequest(req);
    const isSuperAdmin = isSuperAdminSession(session);

    if (!isKeyAuthorized && !isSuperAdmin) {
      const accept = req.headers.get('accept') || '';
      if (accept.includes('text/html')) {
        return new NextResponse(
          renderBrowserKeyPromptHtml(candidateKeys.length > 0),
          {
            status: 401,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized. Pass your backup secret in the URL (?key=YOUR_SECRET or /api/admin/backup/YOUR_SECRET), via x-backup-key header, or sign in as Super Admin.',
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
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(fileBuffer.length),
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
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
