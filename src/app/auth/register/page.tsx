'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';
import { GoogleIcon } from '@/components/SocialIcons';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { lang, t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not register account');
      }
      setUser(data.user);
      router.push('/');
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
          <h1 className="font-display text-3xl text-ivory">
            {lang === 'ar' ? 'إنشاء حساب في عريق' : 'Create your account'}
          </h1>
        </div>

        {error && (
          <div className="p-3.5 rounded-md bg-red-950/40 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <a
          href="/api/auth/google"
          className="w-full py-3 px-4 rounded-md bg-ivory text-obsidian hover:bg-white font-medium text-sm flex items-center justify-center gap-2.5 transition-colors"
        >
          <GoogleIcon className="w-4 h-4" />
          <span>{t.continueWithGoogle}</span>
        </a>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gold/15 w-full" />
          <span className="bg-velvet px-3 text-xs text-sand shrink-0">
            {lang === 'ar' ? 'أو أنشئ حساباً جديداً' : 'or register manually'}
          </span>
          <div className="border-t border-gold/15 w-full" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">{t.fullName} *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">{t.emailAddress} *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">{t.phoneNumber}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              dir="ltr"
              placeholder="010XXXXXXXX"
              className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-sand">
              {lang === 'ar' ? 'كلمة المرور (6 أحرف على الأقل)' : 'Password (min 6 characters)'} *
            </label>
            <input
              type="password"
              required
              minLength={6}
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
                ? 'جاري الإنشاء...'
                : 'Creating account...'
              : lang === 'ar'
                ? 'إنشاء الحساب'
                : 'Create account'}
          </button>
        </form>

        <p className="text-center text-xs text-sand">
          {lang === 'ar' ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
          <Link href="/auth/login" className="text-gold hover:underline">
            {t.signIn}
          </Link>
        </p>
      </div>
    </div>
  );
}
