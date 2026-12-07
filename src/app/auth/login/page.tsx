'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';
import { GoogleIcon } from '@/components/SocialIcons';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { lang, t } = useLanguage();

  const nextPath = searchParams.get('next') || '/';
  const oauthError = searchParams.get('error');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    oauthError
      ? lang === 'ar'
        ? `تعذر تسجيل الدخول عبر جوجل (${oauthError}).`
        : `Google sign-in could not be completed (${oauthError}).`
      : ''
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sign in failed');
      }
      setUser(data.user);
      router.push(nextPath.startsWith('/') ? nextPath : '/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-lg bg-velvet border border-gold/20 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/assets/areeq-logo.png"
            alt="Areeq Perfumes"
            className="w-20 h-20 rounded-full mx-auto object-contain"
          />
          <h1 className="font-display text-3xl text-ivory">{t.signIn}</h1>
          <p className="text-xs text-sand">
            {lang === 'ar'
              ? 'سجل دخولك لمتابعة طلباتك وإتمام الشراء بسهولة'
              : 'Sign in to track your fragrances and check out faster'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-md bg-red-950/40 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Google OAuth button */}
        <a
          href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
          className="w-full py-3 px-4 rounded-md bg-ivory text-obsidian hover:bg-white font-medium text-sm flex items-center justify-center gap-2.5 transition-colors"
        >
          <GoogleIcon className="w-4 h-4" />
          <span>{t.continueWithGoogle}</span>
        </a>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gold/15 w-full" />
          <span className="bg-velvet px-3 text-xs text-sand shrink-0">
            {lang === 'ar' ? 'أو بالبريد الإلكتروني' : 'or with email'}
          </span>
          <div className="border-t border-gold/15 w-full" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">
              {lang === 'ar' ? 'البريد الإلكتروني أو اسم المستخدم' : 'Email or username'}
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full py-3 rounded-md font-semibold text-sm disabled:opacity-50"
          >
            {submitting
              ? lang === 'ar'
                ? 'جاري الدخول...'
                : 'Signing in...'
              : t.signIn}
          </button>
        </form>

        <div className="pt-2 text-center space-y-2 text-xs text-sand">
          <p>
            {lang === 'ar' ? 'ليس لديك حساب؟ ' : 'New to Areeq? '}
            <Link href="/auth/register" className="text-gold hover:underline">
              {lang === 'ar' ? 'إنشاء حساب جديد' : 'Create an account'}
            </Link>
          </p>
          <p>
            <Link href="/admin/login" className="text-sand/75 hover:text-gold transition-colors">
              {lang === 'ar' ? 'دخول الإدارة (لوحة التحكم)' : 'Administrator sign in'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sand">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
