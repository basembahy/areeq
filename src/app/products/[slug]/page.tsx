'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Package,
} from 'lucide-react';
import { Product } from '@/lib/types';
import { CATEGORY_META } from '@/lib/i18n';
import { useLanguage } from '@/components/LanguageContext';
import { useCart } from '@/components/CartContext';
import { useSettings } from '@/components/SettingsContext';
import { WhatsAppIcon } from '@/components/SocialIcons';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { lang, t, isRtl } = useLanguage();
  const { addItem } = useCart();
  const { settings } = useSettings();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetch(`/api/products/${encodeURIComponent(params.slug)}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product) {
          setProduct(data.product);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-5 aspect-[3/4] rounded-lg bg-velvet" />
          <div className="lg:col-span-7 space-y-5">
            <div className="h-4 w-32 bg-velvet rounded" />
            <div className="h-12 w-2/3 bg-velvet rounded" />
            <div className="h-24 w-full bg-velvet rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <Package className="w-12 h-12 text-gold/40 mx-auto" />
        <h1 className="font-display text-3xl text-ivory">
          {lang === 'ar' ? 'العطر غير موجود' : 'Fragrance not found'}
        </h1>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-md border border-gold/40 text-sm text-gold hover:bg-gold hover:text-obsidian transition-colors"
        >
          {t.continueShopping}
        </Link>
      </div>
    );
  }

  const title = lang === 'ar' ? product.titleAr : product.titleEn;
  const subtitle = lang === 'ar' ? product.subtitleAr : product.subtitleEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const topNotes = lang === 'ar' ? product.topNotesAr : product.topNotesEn;
  const heartNotes = lang === 'ar' ? product.heartNotesAr : product.heartNotesEn;
  const baseNotes = lang === 'ar' ? product.baseNotesAr : product.baseNotesEn;
  const categoryLabel = CATEGORY_META[product.category]?.[lang] || product.category;
  const outOfStock = product.stock <= 0;

  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');
  const waMessage =
    lang === 'ar'
      ? `مرحباً عريق للعطور، أرغب في طلب عطر "${product.titleAr}" (${product.volumeMl} مل) - الكمية: ${quantity}`
      : `Hello Areeq Perfumes, I would like to order "${product.titleEn}" (${product.volumeMl} ml), Quantity: ${quantity}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        href="/#collection"
        className="inline-flex items-center gap-1.5 text-xs text-sand hover:text-gold transition-colors mb-8"
      >
        {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        <span>{t.continueShopping}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Arch-framed Bottle Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div className="areeq-arch p-2.5 border border-gold/25 bg-velvet">
            <div className="areeq-arch overflow-hidden aspect-[3/4] bg-obsidian">
              <img
                src={product.imageUrls[activeImage] || product.imageUrls[0]}
                alt={title}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          {product.imageUrls.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.imageUrls.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-20 rounded overflow-hidden border transition-colors shrink-0 ${
                    idx === activeImage ? 'border-gold' : 'border-gold/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Olfactory Story & Purchase Column */}
        <div className="lg:col-span-7 space-y-7">
          <div className="space-y-2 border-b border-gold/15 pb-6">
            <div className="flex items-center gap-3 text-xs text-gold">
              <span>{categoryLabel}</span>
              <span className="text-gold/40">/</span>
              <span>{product.concentration}</span>
              <span className="text-gold/40">/</span>
              <span>{product.volumeMl} ml</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-medium text-ivory leading-tight">
              {title}
            </h1>

            {subtitle && <p className="text-base text-sand">{subtitle}</p>}

            <div className="flex items-baseline gap-3 pt-3">
              <span className="text-3xl font-semibold text-gold">
                {product.price.toLocaleString()} {t.egp}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-sand/70 line-through">
                  {product.originalPrice.toLocaleString()} {t.egp}
                </span>
              )}
            </div>

            <p className="text-xs flex items-center gap-1.5 pt-1">
              {outOfStock ? (
                <span className="text-red-300">{t.outOfStock}</span>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">
                    {t.inStock} ({product.stock})
                  </span>
                </>
              )}
            </p>
          </div>

          <p className="text-sm sm:text-base text-ivory/85 leading-relaxed max-w-2xl">
            {description}
          </p>

          {/* Fragrance Pyramid */}
          {(topNotes || heartNotes || baseNotes) && (
            <div className="rounded-lg border border-gold/20 bg-velvet p-5 space-y-4">
              <h2 className="font-display text-xl text-ivory">
                {lang === 'ar' ? 'الهرم العطري' : 'Olfactory composition'}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                {topNotes && (
                  <div className="space-y-1">
                    <dt className="text-xs text-gold font-medium">{t.topNotes}</dt>
                    <dd className="text-ivory/85 leading-relaxed">{topNotes}</dd>
                  </div>
                )}
                {heartNotes && (
                  <div className="space-y-1">
                    <dt className="text-xs text-gold font-medium">{t.heartNotes}</dt>
                    <dd className="text-ivory/85 leading-relaxed">{heartNotes}</dd>
                  </div>
                )}
                {baseNotes && (
                  <div className="space-y-1">
                    <dt className="text-xs text-gold font-medium">{t.baseNotes}</dt>
                    <dd className="text-ivory/85 leading-relaxed">{baseNotes}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Purchase actions */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-md border border-gold/25 bg-velvet">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-ivory hover:text-gold"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium text-ivory">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                  className="p-3 text-ivory hover:text-gold"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addItem(product, quantity)}
                className="btn-gold flex-1 min-w-[200px] py-3.5 px-6 rounded-md font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? t.outOfStock : t.addToBag}</span>
              </button>
            </div>

            {cleanWa && (
              <a
                href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-md border border-emerald-500/35 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/60 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.whatsappOrder}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
