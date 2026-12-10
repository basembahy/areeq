import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { prisma } from '@/lib/prisma';
import {
  getSessionFromRequest,
  isSuperAdminSession,
  timingSafeEqualStr,
} from '@/lib/auth';

const execFileAsync = promisify(execFile);

const SKIPPED_FILENAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

function resolveSqlitePath(): string {
  const rawUrl = process.env.DATABASE_URL || 'file:./areeq.db';
  const cleaned = rawUrl.replace(/^file:/, '');
  if (path.isAbsolute(cleaned)) {
    return cleaned;
  }
  return path.resolve(process.cwd(), 'prisma', cleaned);
}

function resolveRarBinary(): string {
  const envBin = process.env.RAR_BIN?.trim();
  if (envBin && fs.existsSync(envBin)) {
    return envBin;
  }

  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\WinRAR\\Rar.exe',
          'C:\\Program Files (x86)\\WinRAR\\Rar.exe',
        ]
      : ['/usr/bin/rar', '/usr/local/bin/rar'];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return 'rar';
}

function copyDirectoryRecursive(srcDir: string, destDir: string): void {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIPPED_FILENAMES.has(entry.name)) continue;

    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildRestoreInstructions(dbFilename: string, generatedAtIso: string): string {
  return [
    'AREEQ PERFUMES — FULL DISASTER-RECOVERY BACKUP',
    `Generated (UTC): ${generatedAtIso}`,
    '',
    'Archive Contents (exact project folder structure):',
    `  - prisma/${dbFilename}          SQLite database snapshot (products, orders, users, settings)`,
    '  - public/uploads/products/      Admin-uploaded product images',
    '  - public/uploads/payments/      Customer payment proof images',
    '  - public/assets/products/       Built-in product catalog images',
    '',
    'How to Restore on a Fresh Server:',
    '  1. Clone the repository and place your .env file in the project root.',
    '  2. Extract this .rar archive directly into the project root (next to package.json),',
    '     overwriting existing prisma/ and public/ folders.',
    '  3. Run: npm install && npx prisma generate && npm run build',
    '  4. Start the application (e.g., systemctl restart areeq.service).',
    '',
  ].join('\n');
}

function renderBrowserKeyPromptHtml(invalidAttempt: boolean): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AREEQ — Full Store Backup (.rar)</title>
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
    <h1>AREEQ Full Backup (.rar)</h1>
    <p>Enter your secret backup key to download a .rar archive containing a consistent SQLite database snapshot and all product &amp; payment photo folders ready for drop-in restore.</p>
    ${invalidAttempt ? '<div class="err">Invalid backup key. Please check your DB_BACKUP_SECRET and try again.</div>' : ''}
    <label for="key">Secret Backup Key</label>
    <input id="key" name="key" type="password" required autocomplete="off" placeholder="Enter DB_BACKUP_SECRET" />
    <button type="submit">Download Full Backup (.rar)</button>
  </form>
</body>
</html>`;
}

export async function handleBackupDownload(
  req: NextRequest,
  pathKey?: string
): Promise<NextResponse> {
  let workDir: string | null = null;
  let streamingStarted = false;

  const cleanupWorkDir = () => {
    if (!workDir) return;
    const dirToDelete = workDir;
    workDir = null;
    try {
      fs.rmSync(dirToDelete, { recursive: true, force: true });
    } catch {
      // ignore cleanup failure
    }
  };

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

    const now = new Date();
    const stamp = now.toISOString().replace(/T/, '_').replace(/:/g, '-').slice(0, 16);
    const filename = `areeq-perfumes-backup_${stamp}.rar`;

    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'areeq-backup-'));
    const stageDir = path.join(workDir, 'stage');
    const stagePrismaDir = path.join(stageDir, 'prisma');
    const stageUploadsDir = path.join(stageDir, 'public', 'uploads');
    const stageAssetProductsDir = path.join(stageDir, 'public', 'assets', 'products');
    const archivePath = path.join(workDir, filename);

    fs.mkdirSync(stagePrismaDir, { recursive: true });
    // Always preserve expected upload folder hierarchy even if empty
    fs.mkdirSync(path.join(stageUploadsDir, 'products'), { recursive: true });
    fs.mkdirSync(path.join(stageUploadsDir, 'payments'), { recursive: true });

    // 1. Atomic, consistent point-in-time SQLite snapshot in prisma/<dbFilename>
    const dbFilename = path.basename(dbPath);
    const stagedDbPath = path.join(stagePrismaDir, dbFilename);
    try {
      const escapedSnapshot = stagedDbPath.replace(/\\/g, '/').replace(/'/g, "''");
      await prisma.$executeRawUnsafe(`VACUUM INTO '${escapedSnapshot}'`);
    } catch {
      try {
        await prisma.$executeRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE);');
      } catch {
        // Ignore checkpoint error in non-WAL mode
      }
      fs.copyFileSync(dbPath, stagedDbPath);
    }

    // 2. Copy runtime uploads (public/uploads/*) and product catalog photos (public/assets/products/*)
    const liveUploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    copyDirectoryRecursive(liveUploadsDir, stageUploadsDir);

    const liveAssetProductsDir = path.resolve(process.cwd(), 'public', 'assets', 'products');
    copyDirectoryRecursive(liveAssetProductsDir, stageAssetProductsDir);

    // 3. Include concise disaster-recovery restore guide at archive root
    fs.writeFileSync(
      path.join(stageDir, 'RESTORE.txt'),
      buildRestoreInstructions(dbFilename, now.toISOString()),
      'utf8'
    );

    // 4. Pack into a real RAR archive preserving the exact folder layout
    const rarBin = resolveRarBinary();
    const rarArgs = [
      'a',
      '-r',
      '-m3',
      '-msjpg;jpeg;png;webp;gif',
      '-idq',
      '-y',
      archivePath,
      'prisma',
      'public',
      'RESTORE.txt',
    ];

    try {
      await execFileAsync(rarBin, rarArgs, {
        cwd: stageDir,
        timeout: 120_000,
        maxBuffer: 10 * 1024 * 1024,
      });
    } catch (rarErr: any) {
      console.error('RAR archiver error:', rarErr?.stderr || rarErr?.message || rarErr);
      return NextResponse.json(
        {
          success: false,
          error:
            'Failed to create .rar backup archive. Ensure the `rar` utility is installed on the server.',
        },
        { status: 500 }
      );
    }

    if (!fs.existsSync(archivePath)) {
      return NextResponse.json(
        { success: false, error: 'Backup archive was not generated.' },
        { status: 500 }
      );
    }

    const archiveStat = fs.statSync(archivePath);
    const nodeStream = fs.createReadStream(archivePath);
    streamingStarted = true;

    let closed = false;
    const webStream = new ReadableStream<Uint8Array>({
      start(controller) {
        nodeStream.on('data', (chunk: string | Buffer) => {
          if (closed) return;
          const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
          controller.enqueue(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
          if (controller.desiredSize !== null && controller.desiredSize <= 0) {
            nodeStream.pause();
          }
        });
        nodeStream.on('end', () => {
          if (closed) return;
          closed = true;
          controller.close();
        });
        nodeStream.on('error', (streamErr) => {
          if (!closed) {
            closed = true;
            controller.error(streamErr);
          }
          nodeStream.destroy();
        });
        nodeStream.on('close', () => {
          cleanupWorkDir();
        });
      },
      pull() {
        if (!closed) {
          nodeStream.resume();
        }
      },
      cancel() {
        closed = true;
        nodeStream.destroy();
      },
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.rar',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(archiveStat.size),
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err: any) {
    console.error('Full RAR backup error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to generate backup archive.' },
      { status: 500 }
    );
  } finally {
    if (!streamingStarted) {
      cleanupWorkDir();
    }
  }
}
