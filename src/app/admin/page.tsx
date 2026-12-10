'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Download,
  Globe,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';
import ProductsTab from '@/components/admin/ProductsTab';
import OrdersTab from '@/components/admin/OrdersTab';
import UsersTab from '@/components/admin/UsersTab';
import SettingsTab from '@/components/admin/SettingsTab';

type TabKey = 'overview' | 'products' | 'orders' | 'users' | 'settings';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  pendingPayments: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading, isAdmin, isSuperAdmin, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();

  const [tab, setTab] = useState<TabKey>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/stats', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!isAdmin) {
        router.replace('/admin/login');
      } else {
        loadStats();
      }
    }
  }, [loading, isAdmin, router, loadStats]);

  if (loading || !isAdmin || !user) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center text-sand text-sm">
        Verifying administrator session...
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
  };

  const navItems: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    {
      key: 'overview',
      label: lang === 'ar' ? 'نظرة عامة' : 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      key: 'products',
      label: lang === 'ar' ? 'العطور' : 'Perfumes',
      icon: <Package className="w-4 h-4" />,
    },
    {
      key: 'orders',
      label: lang === 'ar' ? 'الطلبات' : 'Orders',
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      key: 'users',
      label: lang === 'ar' ? 'المشرفون والمستخدمون' : 'Admins & Users',
      icon: <Users className="w-4 h-4" />,
    },
    {
      key: 'settings',
      label: lang === 'ar' ? 'الإعدادات والنسخ الاحتياطي' : 'Settings & Backup',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-obsidian flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-velvet border-b lg:border-b-0 lg:border-e border-gold/15 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-5 border-b border-gold/15">
            <img
              src="/assets/areeq-logo.png"
              alt="Areeq"
              className="w-11 h-11 rounded-full object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-xl text-ivory truncate">AREEQ Admin</p>
              <p className="text-[11px] text-gold truncate">
                {user.name} (@{user.username})
              </p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-gold text-obsidian font-semibold'
                      : 'text-ivory/80 hover:bg-atelier hover:text-gold'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex lg:flex-col gap-2 pt-4 border-t border-gold/15">
          <Link
            href="/"
            className="flex items-center gap-2 px-3.5 py-2 rounded-md border border-gold/20 text-xs text-ivory hover:border-gold hover:text-gold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'عرض المتجر' : 'View storefront'}</span>
          </Link>

          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-2 px-3.5 py-2 rounded-md border border-gold/20 text-xs text-ivory hover:border-gold transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-gold" />
            <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 rounded-md border border-red-500/25 text-xs text-red-300 hover:bg-red-950/40 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl text-ivory">
                  {lang === 'ar' ? `مرحباً، ${user.name}` : `Welcome, ${user.name}`}
                </h1>
                <p className="text-xs text-sand mt-1">
                  {lang === 'ar'
                    ? 'ملخص أداء متجر عريق للعطور'
                    : 'Live summary of Areeq Perfumes store activity'}
                </p>
              </div>

              {isSuperAdmin && (
                <a
                  href="/api/admin/backup"
                  download
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-gold/35 bg-velvet text-xs font-medium text-gold hover:bg-gold hover:text-obsidian transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full Backup (.rar)</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-lg bg-velvet border border-gold/20 space-y-1">
                <p className="text-xs text-sand">Perfumes listed</p>
                <p className="font-display text-4xl text-ivory">
                  {stats?.totalProducts ?? '—'}
                </p>
              </div>
              <div className="p-5 rounded-lg bg-velvet border border-gold/20 space-y-1">
                <p className="text-xs text-sand">Total orders</p>
                <p className="font-display text-4xl text-ivory">
                  {stats?.totalOrders ?? '—'}
                </p>
              </div>
              <div className="p-5 rounded-lg bg-velvet border border-gold/20 space-y-1">
                <p className="text-xs text-sand">Pending payment reviews</p>
                <p className="font-display text-4xl text-gold">
                  {stats?.pendingPayments ?? '—'}
                </p>
              </div>
              <div className="p-5 rounded-lg bg-velvet border border-gold/20 space-y-1">
                <p className="text-xs text-sand">Gross order value</p>
                <p className="font-display text-3xl text-ivory">
                  {stats ? `${stats.totalRevenue.toLocaleString()} ${t.egp}` : '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setTab('products')}
                className="p-5 rounded-lg bg-velvet border border-gold/15 hover:border-gold text-start space-y-1.5 transition-colors"
              >
                <p className="font-display text-xl text-ivory">Manage perfumes</p>
                <p className="text-xs text-sand">
                  Add new bottles, update pricing, scent notes, stock, and photos.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTab('users')}
                className="p-5 rounded-lg bg-velvet border border-gold/15 hover:border-gold text-start space-y-1.5 transition-colors"
              >
                <p className="font-display text-xl text-ivory">Admins & users</p>
                <p className="text-xs text-sand">
                  Promote registered users to Admin or create dedicated staff logins.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTab('settings')}
                className="p-5 rounded-lg bg-velvet border border-gold/15 hover:border-gold text-start space-y-1.5 transition-colors"
              >
                <p className="font-display text-xl text-ivory">Payments & links</p>
                <p className="text-xs text-sand">
                  Change InstaPay accounts, Vodafone Cash, WhatsApp, Facebook, and Instagram.
                </p>
              </button>
            </div>
          </div>
        )}

        {tab === 'products' && <ProductsTab onChanged={loadStats} />}
        {tab === 'orders' && <OrdersTab onChanged={loadStats} />}
        {tab === 'users' && <UsersTab />}
        {tab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}
