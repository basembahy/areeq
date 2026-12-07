import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getSessionFromRequest,
  SESSION_COOKIE_NAME,
  signToken,
} from '@/lib/auth';
import { DataStore } from '@/lib/data-store';
import { Role, UserSession } from '@/lib/types';

const profileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  username: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username can only contain letters, numbers, dots, underscores, or hyphens')
    .optional(),
  phone: z.string().trim().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid profile data' },
        { status: 400 }
      );
    }

    const { name, username, phone, password } = parsed.data;
    if (username && username !== session.username) {
      const existing = await DataStore.getUserByIdentifier(username);
      if (existing && existing.id !== session.id) {
        return NextResponse.json(
          { success: false, error: 'This username is already taken.' },
          { status: 409 }
        );
      }
    }

    const updated = await DataStore.updateUserAdmin(session.id, {
      name,
      username,
      phone,
      password: password || undefined,
    });

    const newSession: UserSession = {
      id: updated.id,
      username: updated.username,
      name: updated.name,
      email: updated.email,
      role: updated.role as Role,
      permissions: updated.permissions,
      phone: updated.phone || undefined,
      image: updated.image || undefined,
    };

    const res = NextResponse.json({ success: true, user: newSession });
    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl.protocol === 'https:';

    res.cookies.set(SESSION_COOKIE_NAME, signToken(newSession), {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err: any) {
    console.error('Profile update error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Could not update profile' },
      { status: 500 }
    );
  }
}
