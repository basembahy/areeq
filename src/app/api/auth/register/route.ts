import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { signToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { Role, UserSession } from '@/lib/types';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid registration data' },
        { status: 400 }
      );
    }

    const { name, email, password, phone } = parsed.data;
    const existing = await DataStore.getUserByIdentifier(email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const baseUsername = email
      .split('@')[0]
      .replace(/[^a-zA-Z0-9_]/g, '')
      .slice(0, 18) || 'customer';
    const username = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await DataStore.createUser({
      username,
      email,
      password,
      name,
      phone,
      role: 'USER',
      permissions: [],
    });

    const session: UserSession = {
      id: created.id,
      username: created.username,
      name: created.name,
      email: created.email,
      role: created.role as Role,
      permissions: [],
      phone: created.phone || undefined,
    };

    const token = signToken(session);
    const response = NextResponse.json({ success: true, user: session }, { status: 201 });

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
    console.error('Register error:', err);
    return NextResponse.json(
      { success: false, error: 'Could not create account.' },
      { status: 500 }
    );
  }
}
