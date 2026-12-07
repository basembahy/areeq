import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { verifyPassword, signToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { Role, UserSession } from '@/lib/types';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
  adminOnly: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse({
      identifier: body.identifier || body.username || body.email || '',
      password: body.password || '',
      adminOnly: Boolean(body.adminOnly),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }

    const { identifier, password, adminOnly } = parsed.data;
    const user = await DataStore.getUserByIdentifier(identifier);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid username/email or password' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { success: false, error: 'Invalid username/email or password' },
        { status: 401 }
      );
    }

    if (adminOnly && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'This account does not have administrator access.' },
        { status: 403 }
      );
    }

    let permissions: string[] = [];
    try {
      permissions = JSON.parse(user.permissions || '[]');
    } catch {
      permissions = [];
    }

    const session: UserSession = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role as Role,
      permissions,
      phone: user.phone || undefined,
      image: user.image || undefined,
    };

    const token = signToken(session);
    const response = NextResponse.json({ success: true, user: session });

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl.protocol === 'https:';

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, error: 'Authentication failed. Please try again.' },
      { status: 500 }
    );
  }
}
