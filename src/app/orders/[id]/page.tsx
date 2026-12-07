'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  UploadCloud,
  Copy,
  Check,
  FileCheck,
  Package,
} from 'lucide-react';
import { Order } from '@/lib/types';
import { useLanguage } from '@/components/LanguageContext';
import { useSettings } from '@/components/SettingsContext';
import { WhatsAppIcon } from '@/components/SocialIcons';

export default function OrderDetailsPage({ params }: { params: { id: string } }) {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [senderNote, setSenderNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const loadOrder = useCallback(() => {
    fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setOrder(data.order);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !order) return;
    setUploading(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'payments');

      const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || 'Could not upload receipt image');
      }

      const patchRes = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPLOAD_PROOF',
          paymentProofImage: uploadData.url,
          senderNote,
        }),
      });
      const patchData = await patchRes.json();
      if (!patchRes.ok || !patchData.success) {
        throw new Error(patchData.error || 'Could not attach receipt to order');
      }

      setOrder(patchData.order);
      setFile(null);
      setPreview(null);
      setSenderNote('');
    } catch (err: any) {
      setError(err.message || 'Receipt upload failed');
    } finally {
      setUploading(false);
    }
  };

  const copyAccount = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sand">
        {lang === 'ar' ? 'جاري تحميل تفاصيل الطلب...' : 'Loading order details...'}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <Package className="w-12 h-12 text-gold/40 mx-auto" />
        <h1 className="font-display text-3xl text-ivory">
          {lang === 'ar' ? 'لم يتم العثور على الطلب' : 'Order not found'}
        </h1>
        <Link
          href="/orders/track"
          className="inline-block px-6 py-3 rounded-md border border-gold/40 text-sm text-gold hover:bg-gold hover:text-obsidian transition-colors"
        >
          {t.trackOrder}
        </Link>
      </div>
    );
  }

  const paymentTarget =
    order.paymentAccountUsed ||
    (order.paymentMethod === 'INSTAPAY'
      ? settings.instapay_accounts[0]?.address
      : order.paymentMethod === 'VODAFONE_CASH'
        ? settings.vodafone_cash_numbers[0]?.number
        : '');

  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');
  const waConfirmMessage =
    lang === 'ar'
      ? `مرحباً عريق للعطور، أود متابعة طلبي رقم #${order.orderNumber} بقيمة ${order.totalAmount.toLocaleString()} ج.م`
      : `Hello Areeq Perfumes, I am following up on order #${order.orderNumber} (${order.totalAmount.toLocaleString()} EGP).`;

  const statusText: Record<string, string> = {
    PENDING: t.orderStatusPending,
    PROCESSING: t.orderStatusProcessing,
    SHIPPED: t.orderStatusShipped,
    DELIVERED: t.orderStatusDelivered,
    CANCELLED: t.orderStatusCancelled,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Order header card */}
      <div className="p-6 sm:p-8 rounded-lg bg-velvet border border-gold/20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gold/15">
          <div>
            <p className="text-xs text-gold mb-1">
              {lang === 'ar' ? 'رقم الطلب' : 'Order reference'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ivory" dir="ltr">
              #{order.orderNumber}
            </h1>
            <p className="text-xs text-sand mt-1">
              {new Date(order.createdAt).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-gold/30 bg-obsidian text-xs font-medium text-gold">
              <Package className="w-3.5 h-3.5" />
              <span>{statusText[order.status] || order.status}</span>
            </span>

            {order.paymentMethod !== 'COD' && (
              <>
                {order.paymentStatus === 'PENDING_PAYMENT' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-amber-500/40 bg-amber-950/30 text-xs font-medium text-amber-300">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.statusPendingPayment}</span>
                  </span>
                )}
                {order.paymentStatus === 'PAYMENT_SUBMITTED' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-sky-500/40 bg-sky-950/30 text-xs font-medium text-sky-300">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>{t.statusPaymentSubmitted}</span>
                  </span>
                )}
                {order.paymentStatus === 'APPROVED' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-emerald-500/40 bg-emerald-950/30 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.statusApproved}</span>
                  </span>
                )}
                {order.paymentStatus === 'REJECTED' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-red-500/40 bg-red-950/30 text-xs font-medium text-red-300">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t.statusRejected}</span>
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Summary grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-md bg-obsidian border border-gold/15">
            <p className="text-xs text-sand mb-1">{t.fullName}</p>
            <p className="font-medium text-ivory">{order.customerName}</p>
            <p className="text-xs text-sand mt-0.5" dir="ltr">
              {order.customerPhone}
            </p>
          </div>
          <div className="p-4 rounded-md bg-obsidian border border-gold/15">
            <p className="text-xs text-sand mb-1">{t.address}</p>
            <p className="font-medium text-ivory">{order.shippingCity}</p>
            <p className="text-xs text-sand mt-0.5">{order.shippingAddress}</p>
          </div>
          <div className="p-4 rounded-md bg-obsidian border border-gold/15">
            <p className="text-xs text-sand mb-1">{t.total}</p>
            <p className="text-xl font-semibold text-gold">
              {order.totalAmount.toLocaleString()} {t.egp}
            </p>
            <p className="text-xs text-sand mt-0.5">
              {order.paymentMethod === 'INSTAPAY'
                ? t.instaPay
                : order.paymentMethod === 'VODAFONE_CASH'
                  ? t.vodafoneCash
                  : t.cod}
            </p>
          </div>
        </div>

        {order.adminNote && (
          <div className="p-4 rounded-md bg-atelier border border-gold/30 text-sm text-ivory">
            <span className="text-xs text-gold block mb-1">
              {lang === 'ar' ? 'ملاحظة من دار عريق:' : 'Note from Areeq:'}
            </span>
            {order.adminNote}
          </div>
        )}
      </div>

      {/* Receipt Upload Flow for InstaPay & Vodafone Cash */}
      {order.paymentMethod !== 'COD' &&
        (order.paymentStatus === 'PENDING_PAYMENT' || order.paymentStatus === 'REJECTED') && (
          <div className="p-6 sm:p-8 rounded-lg bg-velvet border border-gold/25 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-2xl text-ivory flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-gold" />
                <span>{t.uploadReceipt}</span>
              </h2>
              <p className="text-sm text-sand">
                {lang === 'ar'
                  ? 'حوّل المبلغ إلى الحساب أدناه ثم ارفع صورة الإيصال لتأكيد طلبك.'
                  : 'Transfer the order total to the account below, then upload your transfer screenshot.'}
              </p>
            </div>

            {paymentTarget && (
              <div className="p-4 rounded-md bg-obsidian border border-gold/25 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-sand">
                    {order.paymentMethod === 'INSTAPAY' ? t.instaPay : t.vodafoneCash}
                  </p>
                  <p className="text-base font-mono font-semibold text-ivory break-all" dir="ltr">
                    {paymentTarget}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyAccount(paymentTarget)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-gold/35 text-xs text-gold hover:bg-gold hover:text-obsidian transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? t.copied : t.copy}</span>
                </button>
              </div>
            )}

            {error && (
              <p className="text-sm text-red-300 bg-red-950/40 border border-red-500/35 rounded-md p-3">
                {error}
              </p>
            )}

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sand">
                  {lang === 'ar'
                    ? 'حسابك أو رقم الهاتف الذي تم التحويل منه (اختياري)'
                    : 'Your sender phone or InstaPay handle (optional)'}
                </label>
                <input
                  type="text"
                  value={senderNote}
                  onChange={(e) => setSenderNote(e.target.value)}
                  placeholder="010XXXXXXXX / name@instapay"
                  dir="ltr"
                  className="w-full px-4 py-2.5 rounded-md bg-obsidian border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-sand block">
                  {lang === 'ar' ? 'صورة إيصال التحويل *' : 'Transfer receipt screenshot *'}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleFileChange}
                  className="block w-full text-xs text-sand file:me-4 file:py-2.5 file:px-4 file:rounded-md file:border file:border-gold/30 file:bg-atelier file:text-ivory hover:file:border-gold cursor-pointer"
                />
                {preview && (
                  <img
                    src={preview}
                    alt="Receipt preview"
                    className="mt-3 max-h-64 rounded-md border border-gold/20 object-contain"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={uploading || !file}
                className="btn-gold px-6 py-3 rounded-md font-semibold text-sm disabled:opacity-40"
              >
                {uploading
                  ? lang === 'ar'
                    ? 'جاري رفع الإيصال...'
                    : 'Uploading receipt...'
                  : lang === 'ar'
                    ? 'إرسال الإيصال للمراجعة'
                    : 'Submit receipt for confirmation'}
              </button>
            </form>
          </div>
        )}

      {/* Uploaded receipt preview when submitted/approved */}
      {order.paymentProofImage && (
        <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-3">
          <h2 className="font-display text-xl text-ivory">
            {lang === 'ar' ? 'إيصال التحويل المرفق' : 'Submitted transfer receipt'}
          </h2>
          {order.paymentSenderPhoneOrAccount && (
            <p className="text-xs text-sand">
              {lang === 'ar' ? 'المرسل:' : 'Sender:'}{' '}
              <span className="text-ivory" dir="ltr">
                {order.paymentSenderPhoneOrAccount}
              </span>
            </p>
          )}
          <img
            src={order.paymentProofImage}
            alt="Payment proof"
            className="max-h-80 rounded-md border border-gold/20 object-contain"
          />
        </div>
      )}

      {/* Ordered Items */}
      <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
        <h2 className="font-display text-2xl text-ivory">
          {lang === 'ar' ? 'العطور المطلوبة' : 'Ordered fragrances'}
        </h2>
        <div className="divide-y divide-gold/10">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-ivory">{item.productTitle}</p>
                <p className="text-xs text-sand">
                  {item.volumeMl} ml × {item.quantity}
                </p>
              </div>
              <span className="font-medium text-gold">
                {(item.unitPrice * item.quantity).toLocaleString()} {t.egp}
              </span>
            </div>
          ))}
        </div>

        {cleanWa && (
          <div className="pt-4 border-t border-gold/15 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-sand">
              {lang === 'ar'
                ? 'هل تحتاج مساعدة سريعة بخصوص هذا الطلب؟'
                : 'Need fast assistance regarding this order?'}
            </p>
            <a
              href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(waConfirmMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-emerald-500/40 bg-emerald-950/35 text-emerald-300 hover:bg-emerald-950/70 text-xs font-medium transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>{t.chatWhatsapp}</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
