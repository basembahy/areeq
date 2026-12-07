'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';
import { GoogleIcon } from '@/components/SocialIcons';

export default function AdminLoginPage() {
  const router = useRouter();
  const { isAdmin, loading, setUser } = useAuth();
  const { lang, toggleLang } = useLanguage();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && isAdmin) {
      router.replace('/admin');
    }
  }, [loading, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, adminOnly: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Administrator authentication failed');
      }
      setUser(data.user);
      router.push('/admin');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between text-xs text-sand">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'العودة إلى المتجر' : 'Back to store'}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            className="px-2.5 py-1 rounded border border-gold/20 hover:border-gold text-ivory"
          >
            {lang === 'en' ? 'العربية' : 'EN'}
          </button>
        </div>

        <div className="p-8 rounded-lg bg-velvet border border-gold/25 space-y-6">
          <div className="text-center space-y-2.5">
            <img
              src="/assets/areeq-logo.png"
              alt="Areeq Perfumes"
              className="w-20 h-20 rounded-full mx-auto object-contain"
            />
            <div className="inline-flex items-center gap-1.5 text-xs text-gold">
              <Shield className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'بوابة إدارة المتجر' : 'Areeq Admin Console'}</span>
            </div>
            <h1 className="font-display text-3xl text-ivory">
              {lang === 'ar' ? 'تسجيل دخول الإدارة' : 'Administrator sign in'}
            </h1>
            <p className="text-xs text-sand">
              {lang === 'ar'
                ? 'أدخل اسم المستخدم الإداري وكلمة المرور للتحكم في العطور والطلبات والإعدادات.'
                : 'Sign in with your administrator credentials to manage fragrances, orders, and store settings.'}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-md bg-red-950/40 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-sand">
                {lang === 'ar' ? 'اسم المستخدم أو البريد الإلكتروني' : 'Admin username or email'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="areeq_admin"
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
                  ? 'جاري التحقق...'
                  : 'Verifying access...'
                : lang === 'ar'
                  ? 'الدخول إلى لوحة الإدارة'
                  : 'Enter admin console'}
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gold/15 w-full" />
            <span className="bg-velvet px-3 text-[11px] text-sand shrink-0">
              {lang === 'ar' ? 'للمشرفين المرتبطين بجوجل' : 'For Google-promoted admins'}
            </span>
            <div className="border-t border-gold/15 w-full" />
          </div>

          <a
            href="/api/auth/google?next=/admin"
            className="w-full py-2.5 px-4 rounded-md border border-gold/25 bg-obsidian text-ivory hover:border-gold text-xs font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <GoogleIcon className="w-4 h-4" />
            <span>
              {lang === 'ar' ? 'المتابعة بحساب جوجل الإداري' : 'Sign in with Google Admin account'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
