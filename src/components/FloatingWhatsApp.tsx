'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useSettings } from './SettingsContext';
import { useLanguage } from './LanguageContext';
import { WhatsAppIcon } from './SocialIcons';

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const { lang } = useLanguage();
  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');

  // Keep checkout inputs unobstructed on small mobile screens
  if (!cleanWa || pathname.startsWith('/checkout')) return null;

  return (
    <a
      href={`https://wa.me/${cleanWa}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat with Areeq on WhatsApp'}
      className="fixed bottom-4 end-4 sm:bottom-5 sm:end-5 z-30 inline-flex items-center gap-2 p-3 sm:px-4 sm:py-3 rounded-full bg-velvet border border-emerald-500/45 text-emerald-300 shadow-2xl hover:bg-emerald-950/90 transition-colors"
    >
      <WhatsAppIcon className="w-5 h-5" />
      <span className="hidden sm:inline text-xs font-medium">
        {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
      </span>
    </a>
  );
}
