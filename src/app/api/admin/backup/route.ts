import { NextRequest } from 'next/server';
import { handleBackupDownload } from '@/lib/backup';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return handleBackupDownload(req);
}
