'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Copy,
  Check,
  ShoppingBag,
  AlertCircle,
  ShieldCheck,
  Landmark,
  Smartphone,
  Banknote,
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { useLanguage } from '@/components/LanguageContext';
import { useAuth } from '@/components/AuthContext';
import { useSettings } from '@/components/SettingsContext';
import { PaymentMethod } from '@/lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { settings } = useSettings();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingCity, setShippingCity] = useState('Cairo');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('INSTAPAY');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [copiedVal, setCopiedVal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerEmail((prev) => prev || user.email || '');
      setCustomerPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (paymentMethod === 'INSTAPAY') {
      setSelectedAccount(settings.instapay_accounts?.[0]?.address || '');
    } else if (paymentMethod === 'VODAFONE_CASH') {
      setSelectedAccount(settings.vodafone_cash_numbers?.[0]?.number || '');
    } else {
      setSelectedAccount('');
    }
  }, [paymentMethod, settings]);

  const shippingFee =
    subtotal >= settings.free_shipping_threshold ? 0 : settings.shipping_fee;
  const totalAmount = subtotal + shippingFee;

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedVal(val);
    setTimeout(() => setCopiedVal(''), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError(t.cartEmpty);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingCity,
          shippingAddress,
          notes,
          paymentMethod,
          paymentAccountUsed: selectedAccount || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not place order');
      }

      clearCart();
      router.push(`/orders/${data.order.id}`);
    } catch (err: any) {
      setError(err.message || 'Order submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-gold/40 mx-auto" />
        <h1 className="font-display text-3xl text-ivory">{t.cartEmpty}</h1>
        <Link
          href="/#collection"
          className="btn-gold inline-block px-6 py-3 rounded-md text-sm font-semibold"
        >
          {t.continueShopping}
        </Link>
      </div>
    );
  }

  const activeAccounts =
    paymentMethod === 'INSTAPAY'
      ? settings.instapay_accounts
      : paymentMethod === 'VODAFONE_CASH'
        ? settings.vodafone_cash_numbers
        : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ivory">
          {lang === 'ar' ? 'إتمام الطلب والدفع' : 'Complete your order'}
        </h1>
        <p className="text-sm text-sand">
          {lang === 'ar'
            ? 'أدخل عنوان التوصيل واختر وسيلة الدفع المناسبة لك.'
            : 'Provide your delivery address and choose how you prefer to pay.'}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-950/40 border border-red-500/40 flex items-center gap-3 text-sm text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Delivery Info */}
          <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
            <h2 className="font-display text-2xl text-ivory">{t.customerInfo}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.fullName} *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.phoneNumber} *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  dir="ltr"
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.emailAddress}</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  dir="ltr"
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.city} *</label>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder={lang === 'ar' ? 'القاهرة، الجيزة، الإسكندرية...' : 'Cairo, Giza, Alexandria...'}
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.orderNotes}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={lang === 'ar' ? 'ملاحظات التوصيل أو التغليف كهدية' : 'Gift wrap or delivery timing'}
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-sand">{t.address} *</label>
                <textarea
                  required
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'الشارع، رقم العمارة، الشقة، أقرب معلم'
                      : 'Street name, building, apartment, nearest landmark'
                  }
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Payment Method (InstaPay / Vodafone Cash / COD) */}
          <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-5">
            <h2 className="font-display text-2xl text-ivory">{t.paymentMethod}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {settings.instapay_accounts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('INSTAPAY')}
                  className={`p-4 rounded-lg border text-start transition-colors space-y-1.5 ${
                    paymentMethod === 'INSTAPAY'
                      ? 'bg-atelier border-gold'
                      : 'bg-obsidian border-gold/15 hover:border-gold/40'
                  }`}
                >
                  <Landmark className="w-5 h-5 text-gold" />
                  <p className="text-sm font-semibold text-ivory">{t.instaPay}</p>
                  <p className="text-xs text-sand">
                    {lang === 'ar' ? 'تحويل فوري بدون رسوم' : 'Instant bank transfer'}
                  </p>
                </button>
              )}

              {settings.vodafone_cash_numbers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('VODAFONE_CASH')}
                  className={`p-4 rounded-lg border text-start transition-colors space-y-1.5 ${
                    paymentMethod === 'VODAFONE_CASH'
                      ? 'bg-atelier border-gold'
                      : 'bg-obsidian border-gold/15 hover:border-gold/40'
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-gold" />
                  <p className="text-sm font-semibold text-ivory">{t.vodafoneCash}</p>
                  <p className="text-xs text-sand">
                    {lang === 'ar' ? 'تحويل محفظة إلكترونية' : 'Mobile wallet transfer'}
                  </p>
                </button>
              )}

              {settings.cod_enabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 rounded-lg border text-start transition-colors space-y-1.5 ${
                    paymentMethod === 'COD'
                      ? 'bg-atelier border-gold'
                      : 'bg-obsidian border-gold/15 hover:border-gold/40'
                  }`}
                >
                  <Banknote className="w-5 h-5 text-gold" />
                  <p className="text-sm font-semibold text-ivory">{t.cod}</p>
                  <p className="text-xs text-sand">
                    {lang === 'ar' ? 'ادفع نقداً عند الاستلام' : 'Pay on delivery'}
                  </p>
                </button>
              )}
            </div>

            {paymentMethod !== 'COD' && activeAccounts.length > 0 && (
              <div className="p-4 rounded-lg bg-obsidian border border-gold/20 space-y-3">
                <p className="text-xs font-medium text-gold">
                  {lang === 'ar'
                    ? 'اختر الحساب للتحويل إليه ثم اضغط تأكيد الطلب لرفع صورة الإيصال:'
                    : 'Select an account to transfer to, then confirm your order to upload the transfer receipt:'}
                </p>

                <div className="space-y-2.5">
                  {activeAccounts.map((acc, idx) => {
                    const val = acc.address || acc.number || '';
                    const selected = selectedAccount === val;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedAccount(val)}
                        className={`p-3.5 rounded-md border cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                          selected
                            ? 'bg-atelier border-gold'
                            : 'bg-velvet border-gold/15 hover:border-gold/40'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          {acc.title && (
                            <p className="text-xs text-sand">{acc.title}</p>
                          )}
                          <p className="text-sm font-semibold text-ivory font-mono break-all" dir="ltr">
                            {val}
                          </p>
                          {acc.holderName && (
                            <p className="text-[11px] text-sand/80">{acc.holderName}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyText(val);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/30 text-xs text-gold hover:bg-gold hover:text-obsidian transition-colors shrink-0"
                        >
                          {copiedVal === val ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.copy}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <ol className="list-decimal list-inside text-xs text-sand space-y-1 pt-2">
                  <li>
                    {lang === 'ar'
                      ? `حوّل إجمالي المبلغ (${totalAmount.toLocaleString()} ج.م) إلى الحساب المختار أعلاه.`
                      : `Transfer the full order total (${totalAmount.toLocaleString()} EGP) to the selected account.`}
                  </li>
                  <li>
                    {lang === 'ar'
                      ? 'احفظ لقطة شاشة (سكرين شوت) لإيصال التحويل.'
                      : 'Save a screenshot of the completed transfer receipt.'}
                  </li>
                  <li>
                    {lang === 'ar'
                      ? 'اضغط تأكيد الطلب لرفع الإيصال ومتابعة تجهيز عطرك فوراً.'
                      : 'Confirm your order to upload the receipt on the next screen.'}
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-5 sticky top-28">
            <h2 className="font-display text-2xl text-ivory">
              {lang === 'ar' ? 'ملخص الطلب' : 'Order summary'}
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pe-1">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-gold/10 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.imageUrls[0]}
                      alt=""
                      className="w-12 h-14 rounded object-cover shrink-0 bg-obsidian"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-ivory truncate">
                        {lang === 'ar' ? item.product.titleAr : item.product.titleEn}
                      </p>
                      <p className="text-xs text-sand">
                        {item.product.volumeMl} ml × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-gold shrink-0">
                    {(item.product.price * item.quantity).toLocaleString()} {t.egp}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-sand">
                <span>{t.subtotal}</span>
                <span>
                  {subtotal.toLocaleString()} {t.egp}
                </span>
              </div>
              <div className="flex justify-between text-sand">
                <span>{t.shipping}</span>
                <span>
                  {shippingFee === 0
                    ? t.free
                    : `${shippingFee.toLocaleString()} ${t.egp}`}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-ivory pt-3 border-t border-gold/15">
                <span>{t.total}</span>
                <span className="text-gold">
                  {totalAmount.toLocaleString()} {t.egp}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full py-3.5 rounded-md font-semibold text-sm disabled:opacity-50"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري تسجيل الطلب...'
                  : 'Confirming order...'
                : t.placeOrder}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-sand">
              <ShieldCheck className="w-4 h-4 text-gold" />
              <span>
                {lang === 'ar'
                  ? 'جميع العطور أصلية ومختومة من دار عريق'
                  : 'Authentic sealed fragrances directly from House of Areeq'}
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
