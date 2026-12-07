import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission, isAdminSession } from '@/lib/auth';
import { Role } from '@/lib/types';

export const dynamic = 'force-dynamic';

const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Invalid username characters'),
  name: z.string().trim().min(2, 'Display name is required'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().optional(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).default('ADMIN'),
  permissions: z.array(z.string()).default(['products', 'orders', 'settings']),
});

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!isAdminSession(session)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const users = await DataStore.getAllUsers();
    return NextResponse.json({ success: true, users });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'admins')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Admin management permission required' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid admin fields' },
        { status: 400 }
      );
    }

    const { username, name, email, password, phone, role, permissions } = parsed.data;
    if (role === 'SUPER_ADMIN' && session?.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Only a Super Admin can create another Super Admin.' },
        { status: 403 }
      );
    }

    const existingUsername = await DataStore.getUserByIdentifier(username);
    const existingEmail = await DataStore.getUserByIdentifier(email);
    if (existingUsername || existingEmail) {
      return NextResponse.json(
        { success: false, error: 'Username or email is already registered.' },
        { status: 409 }
      );
    }

    const created = await DataStore.createUser({
      username,
      name,
      email,
      password,
      phone,
      role: role as Role,
      permissions:
        role === 'SUPER_ADMIN'
          ? ['products', 'orders', 'settings', 'admins']
          : role === 'ADMIN'
            ? permissions
            : [],
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: created.id,
          username: created.username,
          name: created.name,
          email: created.email,
          role: created.role,
          permissions: JSON.parse(created.permissions || '[]'),
          provider: created.provider,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
