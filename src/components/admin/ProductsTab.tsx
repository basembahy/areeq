'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  X,
  UploadCloud,
  Star,
} from 'lucide-react';
import { Product, CategoryType } from '@/lib/types';
import { CATEGORY_META } from '@/lib/i18n';
import { useLanguage } from '@/components/LanguageContext';
import Pagination from '@/components/Pagination';

const EMPTY_FORM = {
  id: '',
  titleEn: '',
  titleAr: '',
  subtitleEn: '',
  subtitleAr: '',
  descriptionEn: '',
  descriptionAr: '',
  category: 'OUD_ORIENTAL' as CategoryType,
  concentration: 'Extrait de Parfum',
  volumeMl: 100,
  topNotesEn: '',
  topNotesAr: '',
  heartNotesEn: '',
  heartNotesAr: '',
  baseNotesEn: '',
  baseNotesAr: '',
  imageUrls: [] as string[],
  price: 1500,
  originalPrice: '' as string | number,
  stock: 15,
  featured: false,
  isAvailable: true,
  sortOrder: 0,
};

export default function ProductsTab({ onChanged }: { onChanged?: () => void }) {
  const { lang, t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [manualUrl, setManualUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        admin: 'true',
        page: String(page),
        pageSize: '10',
        category,
      });
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/products?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [page, category, search]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, sortOrder: total + 1 });
    setManualUrl('');
    setFeedback('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      titleEn: p.titleEn,
      titleAr: p.titleAr,
      subtitleEn: p.subtitleEn || '',
      subtitleAr: p.subtitleAr || '',
      descriptionEn: p.descriptionEn,
      descriptionAr: p.descriptionAr,
      category: p.category,
      concentration: p.concentration,
      volumeMl: p.volumeMl,
      topNotesEn: p.topNotesEn,
      topNotesAr: p.topNotesAr,
      heartNotesEn: p.heartNotesEn,
      heartNotesAr: p.heartNotesAr,
      baseNotesEn: p.baseNotesEn,
      baseNotesAr: p.baseNotesAr,
      imageUrls: [...p.imageUrls],
      price: p.price,
      originalPrice: p.originalPrice ?? '',
      stock: p.stock,
      featured: p.featured,
      isAvailable: p.isAvailable,
      sortOrder: p.sortOrder,
    });
    setManualUrl('');
    setFeedback('');
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      fd.append('folder', 'products');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload failed');
      }
      setForm((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, ...(data.urls || [data.url])],
      }));
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const payload = {
        ...form,
        originalPrice:
          form.originalPrice === '' || Number(form.originalPrice) <= 0
            ? null
            : Number(form.originalPrice),
        imageUrls:
          form.imageUrls.length > 0
            ? form.imageUrls
            : ['/assets/products/oud-malaki.jpg'],
      };

      const url = form.id ? `/api/products/${form.id}` : '/api/products';
      const method = form.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not save perfume');
      }

      setModalOpen(false);
      await loadProducts();
      onChanged?.();
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    const ok = window.confirm(
      lang === 'ar'
        ? `هل أنت متأكد من حذف عطر "${p.titleAr}"؟`
        : `Delete "${p.titleEn}" from the catalog?`
    );
    if (!ok) return;
    const res = await fetch(`/api/products/${p.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      await loadProducts();
      onChanged?.();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-ivory">
            {lang === 'ar' ? 'إدارة العطور والمنتجات' : 'Perfume catalog'}
          </h2>
          <p className="text-xs text-sand mt-0.5">
            {lang === 'ar'
              ? `إجمالي العطور المسجلة: ${total}`
              : `${total} fragrances stored in SQLite`}
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="btn-gold px-5 py-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة عطر جديد' : 'Add fragrance'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-sand absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={lang === 'ar' ? 'بحث بالاسم أو النوتات...' : 'Search by name or notes...'}
            className="w-full ps-10 pe-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          {Object.keys(CATEGORY_META).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_META[c][lang]}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-gold/20 bg-velvet overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-gold/15 bg-obsidian text-xs text-sand">
            <tr>
              <th className="py-3.5 px-4 text-start font-medium">
                {lang === 'ar' ? 'العطر' : 'Fragrance'}
              </th>
              <th className="py-3.5 px-4 text-start font-medium">
                {lang === 'ar' ? 'الفئة' : 'Category'}
              </th>
              <th className="py-3.5 px-4 text-start font-medium">
                {lang === 'ar' ? 'السعر' : 'Price'}
              </th>
              <th className="py-3.5 px-4 text-start font-medium">
                {lang === 'ar' ? 'المخزون' : 'Stock'}
              </th>
              <th className="py-3.5 px-4 text-start font-medium">
                {lang === 'ar' ? 'الحالة' : 'Status'}
              </th>
              <th className="py-3.5 px-4 text-end font-medium">
                {lang === 'ar' ? 'إجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sand text-xs">
                  Loading...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sand text-xs">
                  {lang === 'ar' ? 'لا توجد عطور.' : 'No fragrances found.'}
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-atelier/60 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrls[0]}
                        alt=""
                        className="w-11 h-14 rounded object-cover bg-obsidian shrink-0"
                      />
                      <div>
                        <p className="font-medium text-ivory flex items-center gap-1.5">
                          <span>{p.titleEn}</span>
                          {p.featured && <Star className="w-3.5 h-3.5 text-gold fill-gold" />}
                        </p>
                        <p className="text-xs text-sand">
                          {p.titleAr} ({p.volumeMl} ml)
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-sand">
                    {CATEGORY_META[p.category]?.[lang] || p.category}
                  </td>
                  <td className="py-3 px-4 font-medium text-gold whitespace-nowrap">
                    {p.price.toLocaleString()} {t.egp}
                  </td>
                  <td className="py-3 px-4 text-ivory">{p.stock}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-xs ${
                        p.isAvailable
                          ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/30'
                          : 'bg-zinc-900 text-sand border border-gold/15'
                      }`}
                    >
                      {p.isAvailable
                        ? lang === 'ar'
                          ? 'ظاهر'
                          : 'Visible'
                        : lang === 'ar'
                          ? 'مخفي'
                          : 'Hidden'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 rounded border border-gold/20 text-ivory hover:border-gold hover:text-gold me-2"
                      aria-label="Edit perfume"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-2 rounded border border-red-500/25 text-red-300 hover:bg-red-950/50"
                      aria-label="Delete perfume"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        onPageChange={setPage}
      />

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg bg-velvet border border-gold/30 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gold/15 pb-4">
              <h3 className="font-display text-2xl text-ivory">
                {form.id
                  ? lang === 'ar'
                    ? 'تعديل العطر'
                    : 'Edit fragrance'
                  : lang === 'ar'
                    ? 'إضافة عطر جديد'
                    : 'Add new fragrance'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-sand hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <p className="text-xs text-red-300 bg-red-950/40 border border-red-500/30 p-3 rounded">
                {feedback}
              </p>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-sand block mb-1">English Title *</label>
                  <input
                    required
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Arabic Title (الاسم بالعربي) *</label>
                  <input
                    required
                    dir="rtl"
                    value={form.titleAr}
                    onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">English Subtitle</label>
                  <input
                    value={form.subtitleEn}
                    onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Arabic Subtitle</label>
                  <input
                    dir="rtl"
                    value={form.subtitleAr}
                    onChange={(e) => setForm({ ...form, subtitleAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>

                <div>
                  <label className="text-xs text-sand block mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as CategoryType })
                    }
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  >
                    <option value="OUD_ORIENTAL">Oud & Oriental</option>
                    <option value="MEN">For Him</option>
                    <option value="WOMEN">For Her</option>
                    <option value="UNISEX">Unisex Niche</option>
                    <option value="GIFT_SETS">Gift Coffrets</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-sand block mb-1">Concentration</label>
                  <input
                    value={form.concentration}
                    onChange={(e) => setForm({ ...form, concentration: e.target.value })}
                    placeholder="Extrait de Parfum"
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-sand block mb-1">Price (EGP) *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-sand block mb-1">Original Price</label>
                    <input
                      type="number"
                      min="0"
                      value={form.originalPrice}
                      onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs text-sand block mb-1">Volume ml</label>
                    <input
                      type="number"
                      min="5"
                      value={form.volumeMl}
                      onChange={(e) => setForm({ ...form, volumeMl: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-sand block mb-1">Stock</label>
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-sand block mb-1">Sort Order</label>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-sand block mb-1">Top Notes (EN)</label>
                  <input
                    value={form.topNotesEn}
                    onChange={(e) => setForm({ ...form, topNotesEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Top Notes (AR)</label>
                  <input
                    dir="rtl"
                    value={form.topNotesAr}
                    onChange={(e) => setForm({ ...form, topNotesAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Heart Notes (EN)</label>
                  <input
                    value={form.heartNotesEn}
                    onChange={(e) => setForm({ ...form, heartNotesEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Heart Notes (AR)</label>
                  <input
                    dir="rtl"
                    value={form.heartNotesAr}
                    onChange={(e) => setForm({ ...form, heartNotesAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Base Notes (EN)</label>
                  <input
                    value={form.baseNotesEn}
                    onChange={(e) => setForm({ ...form, baseNotesEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Base Notes (AR)</label>
                  <input
                    dir="rtl"
                    value={form.baseNotesAr}
                    onChange={(e) => setForm({ ...form, baseNotesAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>

                <div>
                  <label className="text-xs text-sand block mb-1">Description (EN)</label>
                  <textarea
                    rows={3}
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Description (AR)</label>
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="p-4 rounded bg-obsidian border border-gold/15 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-gold">Perfume Photos</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/30 text-xs text-ivory hover:border-gold cursor-pointer">
                    <UploadCloud className="w-3.5 h-3.5 text-gold" />
                    <span>{uploading ? 'Uploading...' : 'Upload images'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualUrl}
                    onChange={(e) => setManualUrl(e.target.value)}
                    placeholder="Or paste image URL (/assets/products/oud-malaki.jpg)"
                    dir="ltr"
                    className="flex-1 px-3 py-2 rounded bg-velvet border border-gold/15 text-xs text-ivory"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!manualUrl.trim()) return;
                      setForm((prev) => ({
                        ...prev,
                        imageUrls: [...prev.imageUrls, manualUrl.trim()],
                      }));
                      setManualUrl('');
                    }}
                    className="px-3 py-2 rounded border border-gold/30 text-xs text-gold hover:bg-gold hover:text-obsidian"
                  >
                    Add URL
                  </button>
                </div>

                {form.imageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {form.imageUrls.map((url, idx) => (
                      <div key={idx} className="relative w-16 h-20 rounded overflow-hidden border border-gold/25">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              imageUrls: prev.imageUrls.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 end-0.5 w-5 h-5 rounded-full bg-black/80 text-white flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 text-xs text-ivory">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="accent-gold"
                  />
                  <span>Visible in storefront</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-gold"
                  />
                  <span>Featured signature release</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gold/15">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-md border border-gold/20 text-xs text-sand hover:text-ivory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gold px-6 py-2.5 rounded-md text-xs font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save fragrance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
