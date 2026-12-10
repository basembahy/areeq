'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Check,
  Database,
  Download,
} from 'lucide-react';
import { PaymentAccountItem, SystemSettings } from '@/lib/types';
import { useSettings } from '@/components/SettingsContext';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';

export default function SettingsTab() {
  const { settings, refreshSettings } = useSettings();
  const { isSuperAdmin } = useAuth();
  const { lang } = useLanguage();

  const [form, setForm] = useState<SystemSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateInstaPay = (idx: number, field: keyof PaymentAccountItem, val: string) => {
    const next = [...form.instapay_accounts];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, instapay_accounts: next });
  };

  const updateVodafone = (idx: number, field: keyof PaymentAccountItem, val: string) => {
    const next = [...form.vodafone_cash_numbers];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, vodafone_cash_numbers: next });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not save settings');
      }
      await refreshSettings();
      setSavedMsg(
        lang === 'ar'
          ? 'تم حفظ جميع الإعدادات وأرقام الدفع والروابط بنجاح.'
          : 'All store settings, payment accounts, and social links have been saved.'
      );
      setTimeout(() => setSavedMsg(''), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl text-ivory">
          {lang === 'ar'
            ? 'إعدادات المتجر والدفع والتواصل'
            : 'Store settings, payments & social links'}
        </h2>
        <p className="text-xs text-sand mt-0.5">
          {lang === 'ar'
            ? 'عدّل أرقام إنستا باي، فودافون كاش، رقم واتساب، روابط فيسبوك وإنستغرام، ورسوم الشحن في أي وقت.'
            : 'Edit InstaPay accounts, Vodafone Cash numbers, WhatsApp, Facebook, Instagram, and delivery fees anytime.'}
        </p>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-md bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-md bg-red-950/40 border border-red-500/40 text-xs text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* InstaPay Accounts */}
        <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl text-ivory">InstaPay accounts</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  instapay_accounts: [
                    ...form.instapay_accounts,
                    { title: 'InstaPay Account', address: '', holderName: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/30 text-xs text-gold hover:bg-gold hover:text-obsidian"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add InstaPay</span>
            </button>
          </div>

          <div className="space-y-3">
            {form.instapay_accounts.map((acc, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded bg-obsidian border border-gold/15 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="text-[11px] text-sand block mb-1">Label</label>
                  <input
                    value={acc.title}
                    onChange={(e) => updateInstaPay(idx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="text-[11px] text-sand block mb-1">InstaPay Address / Phone</label>
                  <input
                    dir="ltr"
                    value={acc.address || ''}
                    onChange={(e) => updateInstaPay(idx, 'address', e.target.value)}
                    placeholder="name@instapay"
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] text-sand block mb-1">Holder Name</label>
                  <input
                    value={acc.holderName || ''}
                    onChange={(e) => updateInstaPay(idx, 'holderName', e.target.value)}
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        instapay_accounts: form.instapay_accounts.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded border border-red-500/30 text-red-300 hover:bg-red-950/50"
                    aria-label="Remove InstaPay"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vodafone Cash Numbers */}
        <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl text-ivory">Vodafone Cash wallets</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  vodafone_cash_numbers: [
                    ...form.vodafone_cash_numbers,
                    { title: 'Vodafone Cash', number: '', holderName: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/30 text-xs text-gold hover:bg-gold hover:text-obsidian"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Wallet</span>
            </button>
          </div>

          <div className="space-y-3">
            {form.vodafone_cash_numbers.map((acc, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded bg-obsidian border border-gold/15 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="text-[11px] text-sand block mb-1">Label</label>
                  <input
                    value={acc.title}
                    onChange={(e) => updateVodafone(idx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="text-[11px] text-sand block mb-1">Wallet Number</label>
                  <input
                    dir="ltr"
                    value={acc.number || ''}
                    onChange={(e) => updateVodafone(idx, 'number', e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] text-sand block mb-1">Holder Name</label>
                  <input
                    value={acc.holderName || ''}
                    onChange={(e) => updateVodafone(idx, 'holderName', e.target.value)}
                    className="w-full px-3 py-2 rounded bg-velvet border border-gold/20 text-xs text-ivory"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        vodafone_cash_numbers: form.vodafone_cash_numbers.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="p-2 rounded border border-red-500/30 text-red-300 hover:bg-red-950/50"
                    aria-label="Remove wallet"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp, Phone & Social Media URLs */}
        <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
          <h3 className="font-display text-2xl text-ivory">WhatsApp & Social Media Pages</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-sand block mb-1">WhatsApp Number (with country code)</label>
              <input
                dir="ltr"
                value={form.support_whatsapp}
                onChange={(e) => setForm({ ...form, support_whatsapp: e.target.value })}
                placeholder="+2010XXXXXXXX"
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Support Phone Display</label>
              <input
                dir="ltr"
                value={form.support_phone}
                onChange={(e) => setForm({ ...form, support_phone: e.target.value })}
                placeholder="+20 100 000 0000"
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Facebook Page URL</label>
              <input
                dir="ltr"
                type="url"
                value={form.facebook_url}
                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Instagram Page URL</label>
              <input
                dir="ltr"
                type="url"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
          </div>
        </div>

        {/* Delivery, COD & Store Identity */}
        <div className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4">
          <h3 className="font-display text-2xl text-ivory">Delivery, Shipping & Store Banner</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-sand block mb-1">Shipping Fee (EGP)</label>
              <input
                type="number"
                min="0"
                value={form.shipping_fee}
                onChange={(e) => setForm({ ...form, shipping_fee: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Free Shipping Threshold (EGP)</label>
              <input
                type="number"
                min="0"
                value={form.free_shipping_threshold}
                onChange={(e) =>
                  setForm({ ...form, free_shipping_threshold: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-ivory cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.cod_enabled}
                  onChange={(e) => setForm({ ...form, cod_enabled: e.target.checked })}
                  className="accent-gold"
                />
                <span>Enable Cash on Delivery</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-sand block mb-1">Store Name (EN)</label>
              <input
                value={form.store_name_en}
                onChange={(e) => setForm({ ...form, store_name_en: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Store Name (AR)</label>
              <input
                dir="rtl"
                value={form.store_name_ar}
                onChange={(e) => setForm({ ...form, store_name_ar: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Top Announcement (EN)</label>
              <input
                value={form.announcement_en}
                onChange={(e) => setForm({ ...form, announcement_en: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="text-xs text-sand block mb-1">Top Announcement (AR)</label>
              <input
                dir="rtl"
                value={form.announcement_ar}
                onChange={(e) => setForm({ ...form, announcement_ar: e.target.value })}
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-gold px-7 py-3 rounded-md font-semibold text-sm disabled:opacity-50"
        >
          {saving ? 'Saving settings...' : 'Save all settings'}
        </button>
      </form>

      {/* Full Store Backup Panel (Super Admin) */}
      {isSuperAdmin && (
        <div className="p-6 rounded-lg bg-velvet border border-gold/30 space-y-4">
          <div className="flex items-center gap-2 text-gold">
            <Database className="w-5 h-5" />
            <h3 className="font-display text-2xl text-ivory">Full store backup (.rar)</h3>
          </div>
          <p className="text-xs text-sand leading-relaxed">
            Download a ready-to-restore <code className="px-1 py-0.5 rounded bg-obsidian text-gold">.rar</code>{' '}
            archive containing a consistent SQLite database snapshot (<code className="px-1 py-0.5 rounded bg-obsidian text-ivory">prisma/areeq.db</code>)
            plus all product and payment photo folders (<code className="px-1 py-0.5 rounded bg-obsidian text-ivory">public/uploads/</code> and{' '}
            <code className="px-1 py-0.5 rounded bg-obsidian text-ivory">public/assets/products/</code>).
            Open directly in any browser with your secret key in the URL:{' '}
            <code className="px-1.5 py-0.5 rounded bg-obsidian text-gold" dir="ltr">
              /api/admin/backup?key=YOUR_DB_BACKUP_SECRET
            </code>{' '}
            or{' '}
            <code className="px-1.5 py-0.5 rounded bg-obsidian text-gold" dir="ltr">
              /api/admin/backup/YOUR_DB_BACKUP_SECRET
            </code>
            .
          </p>

          <a
            href="/api/admin/backup"
            download
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-gold/40 bg-obsidian text-gold hover:bg-gold hover:text-obsidian text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Full Backup (.rar)</span>
          </a>
        </div>
      )}
    </div>
  );
}
