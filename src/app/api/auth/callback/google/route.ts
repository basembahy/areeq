import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { signToken, SESSION_COOKIE_NAME, getRequestBaseUrl } from '@/lib/auth';
import { Role, UserSession } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const returnedState = searchParams.get('state');

  const baseUrl = getRequestBaseUrl(req);
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  if (error || !code) {
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error || 'cancelled')}`, baseUrl)
    );
  }

  // Verify CSRF state cookie
  const rawStateCookie = req.cookies.get('areeq_oauth_state')?.value;
  let nextPath = '/';
  if (rawStateCookie) {
    try {
      const parsed = JSON.parse(rawStateCookie);
      if (!returnedState || parsed.state !== returnedState) {
        return NextResponse.redirect(new URL('/auth/login?error=invalid_state', baseUrl));
      }
      if (typeof parsed.next === 'string' && parsed.next.startsWith('/') && !parsed.next.startsWith('//')) {
        nextPath = parsed.next;
      }
    } catch {
      return NextResponse.redirect(new URL('/auth/login?error=invalid_state', baseUrl));
    }
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/auth/login?error=google_not_configured', baseUrl));
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('Google token exchange failed:', tokenData);
      return NextResponse.redirect(new URL('/auth/login?error=google_exchange_failed', baseUrl));
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();

    if (!profile.email) {
      return NextResponse.redirect(new URL('/auth/login?error=google_no_email', baseUrl));
    }

    const dbUser = await DataStore.upsertOAuthUser({
      email: profile.email,
      name: profile.name || profile.given_name || 'Areeq Guest',
      provider: 'google',
      providerId: profile.sub,
      image: profile.picture,
    });

    let permissions: string[] = [];
    try {
      permissions = JSON.parse(dbUser.permissions || '[]');
    } catch {
      permissions = [];
    }

    const session: UserSession = {
      id: dbUser.id,
      username: dbUser.username,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role as Role,
      permissions,
      phone: dbUser.phone || undefined,
      image: dbUser.image || undefined,
    };

    const token = signToken(session);
    const isHttps = baseUrl.startsWith('https://');

    const response = NextResponse.redirect(new URL(nextPath, baseUrl));
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.set('areeq_oauth_state', '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (err: any) {
    console.error('Google callback error:', err);
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent('google_auth_failed')}`, baseUrl)
    );
  }
}
