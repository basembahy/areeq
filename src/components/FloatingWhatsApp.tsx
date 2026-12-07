'use client';

import React from 'react';
import { useSettings } from './SettingsContext';
import { useLanguage } from './LanguageContext';
import { WhatsAppIcon } from './SocialIcons';

export default function FloatingWhatsApp() {
  const { settings } = useSettings();
  const { lang } = useLanguage();
  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');

  if (!cleanWa) return null;

  return (
    <a
      href={`https://wa.me/${cleanWa}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat with Areeq on WhatsApp'}
      className="fixed bottom-5 end-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-velvet border border-emerald-500/45 text-emerald-300 shadow-2xl hover:bg-emerald-950/90 transition-colors"
    >
      <WhatsAppIcon className="w-5 h-5" />
      <span className="hidden sm:inline text-xs font-medium">
        {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
      </span>
    </a>
  );
}
