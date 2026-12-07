import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getRequestBaseUrl } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const baseUrl = getRequestBaseUrl(req);
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  if (!clientId || clientId === 'your-google-client-id.apps.googleusercontent.com') {
    return NextResponse.redirect(new URL('/auth/login?error=google_not_configured', baseUrl));
  }

  const state = crypto.randomBytes(24).toString('hex');
  const nextPath = req.nextUrl.searchParams.get('next') || '/';
  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/';

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'online',
    prompt: 'select_account',
    state,
  });

  const isHttps = baseUrl.startsWith('https://');
  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );

  response.cookies.set('areeq_oauth_state', JSON.stringify({ state, next: safeNext }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 600,
  });

  return response;
}
