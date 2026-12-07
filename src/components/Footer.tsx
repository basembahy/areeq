'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Shield } from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { useSettings } from './SettingsContext';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

export default function Footer() {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');
  const storeName = lang === 'ar' ? settings.store_name_ar : settings.store_name_en;
  const storeAddress = lang === 'ar' ? settings.store_address_ar : settings.store_address_en;

  return (
    <footer className="border-t border-gold/15 bg-velvet text-sand mt-16 sm:mt-20 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/areeq-logo.png"
                alt={storeName}
                className="w-14 h-14 rounded-full object-contain"
              />
              <div>
                <h2 className="font-display text-2xl font-semibold text-ivory">
                  {storeName}
                </h2>
                <p className="text-xs text-sand">
                  {lang === 'ar'
                    ? 'عطور شرقية ونيش فاخرة بتركيز عالٍ'
                    : 'Handcrafted Oriental & Niche Fragrances'}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-sand max-w-md">
              {lang === 'ar'
                ? 'دار عريق للعطور تقدم توليفات راقية من العود المعتّق والعنبر والمسك، مصممة بثبات طويل لتترك أثراً لا يُنسى في كل مناسبة.'
                : 'Areeq Perfumes crafts long-lasting extrait de parfum compositions built on aged oud, golden amber, damask rose, and pure musk, delivered nationwide across Egypt.'}
            </p>

            {/* Social media buttons (Admin editable!) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-atelier border border-gold/20 text-xs font-medium text-ivory hover:border-gold hover:text-gold transition-colors"
                >
                  <FacebookIcon className="w-4 h-4 text-gold" />
                  <span>{t.followFacebook}</span>
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-atelier border border-gold/20 text-xs font-medium text-ivory hover:border-gold hover:text-gold transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-gold" />
                  <span>{t.followInstagram}</span>
                </a>
              )}
              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-atelier border border-emerald-500/30 text-xs font-medium text-emerald-300 hover:bg-emerald-950/50 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>{t.chatWhatsapp}</span>
                </a>
              )}
            </div>
          </div>

          {/* Navigation & Collections */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-display text-lg font-medium text-ivory">
              {lang === 'ar' ? 'استكشف الدار' : 'Explore the House'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#collection" className="hover:text-gold transition-colors">
                  {t.collection}
                </Link>
              </li>
              <li>
                <Link href="/orders/track" className="hover:text-gold transition-colors">
                  {t.trackOrder}
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-gold transition-colors">
                  {t.account}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 text-sand/80 hover:text-gold transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.adminPortal}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Payment & Concierge */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-display text-lg font-medium text-ivory">
              {lang === 'ar' ? 'الدفع والتواصل' : 'Concierge & Payments'}
            </h3>

            <div className="space-y-2.5 text-sm">
              {settings.support_phone && (
                <div className="flex items-center gap-2.5 text-ivory/90">
                  <Phone className="w-4 h-4 text-gold shrink-0" />
                  <span dir="ltr">{settings.support_phone}</span>
                </div>
              )}
              {storeAddress && (
                <div className="flex items-center gap-2.5 text-sand">
                  <MapPin className="w-4 h-4 text-gold shrink-0" />
                  <span>{storeAddress}</span>
                </div>
              )}
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-xs text-sand">
                {lang === 'ar' ? 'طرق الدفع المعتمدة في مصر:' : 'Accepted payment methods in Egypt:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.instapay_accounts.length > 0 && (
                  <span className="px-3 py-1.5 rounded border border-gold/20 bg-obsidian text-xs text-ivory">
                    {t.instaPay}
                  </span>
                )}
                {settings.vodafone_cash_numbers.length > 0 && (
                  <span className="px-3 py-1.5 rounded border border-gold/20 bg-obsidian text-xs text-ivory">
                    {t.vodafoneCash}
                  </span>
                )}
                {settings.cod_enabled && (
                  <span className="px-3 py-1.5 rounded border border-gold/20 bg-obsidian text-xs text-ivory">
                    {t.cod}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-gold/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sand/80">
          <p>
            © {new Date().getFullYear()} {storeName}.{' '}
            {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </p>
          <p>{lang === 'ar' ? 'عطور فاخرة تُصنع بشغف في مصر' : 'Crafted for lasting presence'}</p>
        </div>
      </div>
    </footer>
  );
}
