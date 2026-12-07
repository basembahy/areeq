'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag,
  User as UserIcon,
  LogOut,
  Shield,
  Menu,
  X,
  Globe,
  Package,
} from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { useSettings } from './SettingsContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang, t } = useLanguage();
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const announcement = lang === 'ar' ? settings.announcement_ar : settings.announcement_en;
  const storeName = lang === 'ar' ? settings.store_name_ar : settings.store_name_en;

  const handleLogout = async () => {
    await logout();
    setAccountMenuOpen(false);
    setMobileOpen(false);
    router.push('/');
  };

  const navLinks = [
    { href: '/', label: t.home },
    { href: '/#collection', label: t.collection },
    { href: '/orders/track', label: t.trackOrder },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-obsidian/92 backdrop-blur-md border-b border-gold/15">
      {announcement && (
        <div className="bg-velvet border-b border-gold/10 py-1.5 sm:py-2 px-3 sm:px-4 text-center text-[11px] sm:text-xs text-sand leading-snug">
          {announcement}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand emblem + wordmark */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 md:flex-initial md:shrink-0 group">
          <img
            src="/assets/areeq-logo.png"
            alt={storeName}
            className="w-9 h-9 sm:w-12 sm:h-12 rounded-full object-contain shrink-0"
          />
          <div className="flex flex-col leading-tight min-w-0">
            <span className="font-display text-lg sm:text-xl lg:text-2xl font-semibold tracking-wide text-ivory group-hover:text-gold transition-colors truncate">
              {storeName}
            </span>
            <span className="hidden sm:block text-[11px] text-sand truncate">
              {lang === 'ar' ? 'دار العطور الشرقية الفاخرة' : 'Fine Oriental Perfumery'}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Primary">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm whitespace-nowrap transition-colors ${
                  active ? 'text-gold font-medium' : 'text-ivory/80 hover:text-gold'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-gold hover:text-gold-bright transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t.adminPortal}</span>
            </Link>
          )}
        </nav>

        {/* Utility controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-ivory/85 border border-gold/20 rounded-md hover:border-gold/50 hover:text-gold transition-colors whitespace-nowrap"
            aria-label={lang === 'ar' ? 'تغيير اللغة' : 'Switch language'}
          >
            <Globe className="w-3.5 h-3.5 text-gold hidden sm:block" />
            <span>{lang === 'en' ? 'العربية' : 'EN'}</span>
          </button>

          {/* Bag button (floating corner count on mobile so adding items never shifts navbar width) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-1.5 sm:gap-2 p-2 sm:px-3 sm:py-2 text-xs font-medium text-ivory border border-gold/20 rounded-md hover:border-gold/50 transition-colors"
            aria-label={t.bag}
          >
            <ShoppingBag className="w-4 h-4 text-gold" />
            <span className="hidden sm:inline">{t.bag}</span>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -end-1.5 sm:static min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-obsidian text-[10px] sm:text-[11px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {/* User account */}
          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-gold/25 bg-velvet hover:border-gold/55 transition-colors text-xs text-ivory"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-6 h-6 rounded-full object-cover border border-gold/40"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-gold/20 text-gold flex items-center justify-center text-xs font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{user.name}</span>
              </button>

              {accountMenuOpen && (
                <div className="absolute end-0 mt-2 w-56 rounded-lg bg-velvet border border-gold/25 shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-gold/10">
                    <p className="text-sm font-medium text-ivory truncate">{user.name}</p>
                    <p className="text-xs text-sand truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-ivory/90 hover:bg-atelier hover:text-gold"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>{t.account}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-gold hover:bg-atelier"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>{t.adminPortal}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-300 hover:bg-atelier text-start"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.signOut}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-velvet border border-gold/30 text-xs font-medium whitespace-nowrap text-ivory hover:border-gold hover:text-gold transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5 text-gold" />
              <span>{t.signIn}</span>
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-md border border-gold/20 text-ivory"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gold/15 bg-velvet px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm text-ivory/90 hover:text-gold"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm text-ivory/90 hover:text-gold"
              >
                {t.account} ({user.name})
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm text-gold"
                >
                  {t.adminPortal}
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="block py-2 text-sm text-red-300"
              >
                {t.signOut}
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm text-gold font-medium"
            >
              {t.signIn}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
