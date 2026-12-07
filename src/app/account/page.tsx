'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, Shield } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';
import { Order } from '@/lib/types';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { lang, t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login?next=/account');
      return;
    }
    if (user) {
      fetch('/api/orders?mine=true&pageSize=30', { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setOrders(data.orders || []);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sand">
        {lang === 'ar' ? 'جاري تحميل الحساب...' : 'Loading your account...'}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="p-6 rounded-lg bg-velvet border border-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border border-gold/40"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gold/20 text-gold flex items-center justify-center font-display text-2xl font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-ivory">{user.name}</h1>
            <p className="text-xs text-sand">{user.email}</p>
          </div>
        </div>

        {isAdmin && (
          <Link
            href="/admin"
            className="btn-gold px-5 py-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Shield className="w-4 h-4" />
            <span>{t.adminPortal}</span>
          </Link>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl text-ivory">{t.account}</h2>

        {loading ? (
          <p className="text-sm text-sand">{lang === 'ar' ? 'جاري التحميل...' : 'Loading orders...'}</p>
        ) : orders.length === 0 ? (
          <div className="p-12 rounded-lg bg-velvet border border-gold/15 text-center space-y-4">
            <Package className="w-10 h-10 text-gold/40 mx-auto" />
            <p className="text-sm text-sand">
              {lang === 'ar' ? 'لا توجد طلبات مسجلة حتى الآن.' : 'You have not placed any orders yet.'}
            </p>
            <Link
              href="/#collection"
              className="btn-gold inline-block px-5 py-2.5 rounded-md text-xs font-semibold"
            >
              {t.continueShopping}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block p-5 rounded-lg bg-velvet border border-gold/15 hover:border-gold/50 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-ivory" dir="ltr">
                      #{order.orderNumber}
                    </p>
                    <p className="text-xs text-sand mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                      {' · '}
                      {order.items.length} {lang === 'ar' ? 'عطر' : 'item(s)'}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-base font-semibold text-gold">
                      {order.totalAmount.toLocaleString()} {t.egp}
                    </p>
                    <p className="text-xs text-sand">{order.status}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
