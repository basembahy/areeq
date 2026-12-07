import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { UserSession } from './types';

export const SESSION_COOKIE_NAME = 'areeq_session';

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'areeq-dev-fallback-secret-change-in-prod';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(user: UserSession): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions || [],
      phone: user.phone,
      image: user.image,
    },
    getJwtSecret(),
    { expiresIn: '30d' }
  );
}

export function verifyToken(token: string): UserSession | null {
  try {
    return jwt.verify(token, getJwtSecret()) as UserSession;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function getSessionFromRequest(req: NextRequest): UserSession | null {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return verifyToken(token);
}

export function isAdminSession(session: UserSession | null): boolean {
  if (!session) return false;
  return session.role === 'SUPER_ADMIN' || session.role === 'ADMIN';
}

export function isSuperAdminSession(session: UserSession | null): boolean {
  return Boolean(session && session.role === 'SUPER_ADMIN');
}

export function hasPermission(session: UserSession | null, permission: string): boolean {
  if (!session) return false;
  if (session.role === 'SUPER_ADMIN') return true;
  if (session.role !== 'ADMIN') return false;
  return Array.isArray(session.permissions) && session.permissions.includes(permission);
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getRequestBaseUrl(req: NextRequest): string {
  const forwardedHost = req.headers.get('x-forwarded-host');
  const host = forwardedHost || req.headers.get('host');
  if (host) {
    const isLocalOrIp =
      host.includes('localhost') ||
      host.includes('127.0.0.1') ||
      /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(host);
    const proto = req.headers.get('x-forwarded-proto') || (isLocalOrIp ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
}
