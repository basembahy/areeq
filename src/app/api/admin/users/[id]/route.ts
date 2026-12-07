import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Role } from '@/lib/types';

const updateUserSchema = z.object({
  username: z.string().trim().min(3).optional(),
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().optional(),
  password: z.string().min(6).optional().or(z.literal('')),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).optional(),
  permissions: z.array(z.string()).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'admins')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Admin management permission required' },
      { status: 403 }
    );
  }

  try {
    const target = await DataStore.getUserById(params.id);
    if (!target) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid update data' },
        { status: 400 }
      );
    }

    const { role, permissions, password, username, name, email, phone } = parsed.data;

    // Prevent non-super-admins from modifying a super admin or promoting to super admin
    if (
      (target.role === 'SUPER_ADMIN' || role === 'SUPER_ADMIN') &&
      session?.role !== 'SUPER_ADMIN'
    ) {
      return NextResponse.json(
        { success: false, error: 'Only a Super Admin can manage Super Admin roles.' },
        { status: 403 }
      );
    }

    // Prevent demoting the last Super Admin
    if (target.role === 'SUPER_ADMIN' && role && role !== 'SUPER_ADMIN') {
      const superAdminCount = await prisma.user.count({ where: { role: 'SUPER_ADMIN' } });
      if (superAdminCount <= 1) {
        return NextResponse.json(
          { success: false, error: 'Cannot demote the last remaining Super Admin.' },
          { status: 400 }
        );
      }
    }

    let finalPermissions = permissions;
    if (role === 'SUPER_ADMIN') {
      finalPermissions = ['products', 'orders', 'settings', 'admins'];
    } else if (role === 'USER') {
      finalPermissions = [];
    } else if (role === 'ADMIN' && (!permissions || permissions.length === 0)) {
      finalPermissions = ['products', 'orders', 'settings'];
    }

    const updated = await DataStore.updateUserAdmin(params.id, {
      username,
      name,
      email,
      phone,
      password: password || undefined,
      role: role as Role | undefined,
      permissions: finalPermissions,
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'admins')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Admin management permission required' },
      { status: 403 }
    );
  }

  try {
    if (session?.id === params.id) {
      return NextResponse.json(
        { success: false, error: 'You cannot delete your own active account.' },
        { status: 400 }
      );
    }

    const target = await DataStore.getUserById(params.id);
    if (!target) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (target.role === 'SUPER_ADMIN') {
      if (session?.role !== 'SUPER_ADMIN') {
        return NextResponse.json(
          { success: false, error: 'Only a Super Admin can remove a Super Admin.' },
          { status: 403 }
        );
      }
      const superAdminCount = await prisma.user.count({ where: { role: 'SUPER_ADMIN' } });
      if (superAdminCount <= 1) {
        return NextResponse.json(
          { success: false, error: 'Cannot delete the last Super Admin.' },
          { status: 400 }
        );
      }
    }

    await DataStore.deleteUser(params.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
