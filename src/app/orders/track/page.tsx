'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function TrackOrderPage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().replace(/^#/, '');
    if (!cleaned) return;
    setError('');
    setSearching(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(
          lang === 'ar'
            ? 'لم نجد طلباً بهذا الرقم. تأكد من رقم الطلب وحاول مجدداً.'
            : 'No order matches that reference number. Check the code and try again.'
        );
        return;
      }
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError(lang === 'ar' ? 'حدث خطأ أثناء البحث.' : 'Could not check order right now.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-20">
      <div className="p-8 rounded-lg bg-velvet border border-gold/20 space-y-6">
        <div className="space-y-2 text-center">
          <img
            src="/assets/areeq-logo.png"
            alt="Areeq"
            className="w-16 h-16 rounded-full mx-auto object-contain"
          />
          <h1 className="font-display text-3xl text-ivory">{t.trackOrder}</h1>
          <p className="text-sm text-sand">
            {lang === 'ar'
              ? 'أدخل رقم طلبك لمتابعة حالة الدفع والشحن أو رفع إيصال التحويل.'
              : 'Enter your Areeq order number to check delivery status or upload a transfer receipt.'}
          </p>
        </div>

        <form onSubmit={handleTrack} className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-sand absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ARQ-2026-12345"
              dir="ltr"
              className="w-full ps-10 pe-4 py-3 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-red-300">{error}</p>}

          <button
            type="submit"
            disabled={searching}
            className="btn-gold w-full py-3 rounded-md font-semibold text-sm disabled:opacity-50"
          >
            {searching
              ? lang === 'ar'
                ? 'جاري البحث...'
                : 'Looking up order...'
              : lang === 'ar'
                ? 'عرض حالة الطلب'
                : 'Find my order'}
          </button>
        </form>
      </div>
    </div>
  );
}
