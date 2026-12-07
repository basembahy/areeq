import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, SESSION_COOKIE_NAME, signToken } from '@/lib/auth';
import { DataStore } from '@/lib/data-store';
import { Role, UserSession } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ success: true, user: null });
  }

  // Re-hydrate from SQLite so role promotions/demotions take effect immediately
  const dbUser = await DataStore.getUserById(session.id);
  if (!dbUser) {
    const res = NextResponse.json({ success: true, user: null });
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  let permissions: string[] = [];
  try {
    permissions = JSON.parse(dbUser.permissions || '[]');
  } catch {
    permissions = [];
  }

  const freshSession: UserSession = {
    id: dbUser.id,
    username: dbUser.username,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role as Role,
    permissions,
    phone: dbUser.phone || undefined,
    image: dbUser.image || undefined,
  };

  const res = NextResponse.json({ success: true, user: freshSession });

  // Refresh JWT cookie if role/name/permissions changed in DB
  if (
    freshSession.role !== session.role ||
    freshSession.name !== session.name ||
    freshSession.username !== session.username ||
    JSON.stringify(freshSession.permissions) !== JSON.stringify(session.permissions)
  ) {
    res.cookies.set(SESSION_COOKIE_NAME, signToken(freshSession), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production' && req.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return res;
}
