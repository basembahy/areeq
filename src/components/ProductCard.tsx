'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/types';
import { CATEGORY_META } from '@/lib/i18n';
import { useLanguage } from './LanguageContext';
import { useCart } from './CartContext';

export default function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useLanguage();
  const { addItem } = useCart();

  const title = lang === 'ar' ? product.titleAr : product.titleEn;
  const subtitle = lang === 'ar' ? product.subtitleAr : product.subtitleEn;
  const categoryLabel = CATEGORY_META[product.category]?.[lang] || product.category;
  const coverImage = product.imageUrls[0] || '/assets/products/oud-malaki.jpg';
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-velvet border border-gold/15 rounded-lg overflow-hidden hover:border-gold/40 transition-colors">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[3/4] bg-obsidian overflow-hidden"
      >
        <img
          src={coverImage}
          alt={title}
          className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
          loading="lazy"
        />

        {/* Quiet architectural badge only when genuinely meaningful (sold out or discount) */}
        {outOfStock ? (
          <span className="absolute top-3 start-3 px-2.5 py-1 rounded bg-obsidian/90 border border-red-400/35 text-[11px] font-medium text-red-300">
            {t.outOfStock}
          </span>
        ) : product.originalPrice && product.originalPrice > product.price ? (
          <span className="absolute top-3 start-3 px-2.5 py-1 rounded bg-obsidian/90 border border-gold/40 text-[11px] font-medium text-gold">
            -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
          </span>
        ) : null}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-sand">
            <span>{categoryLabel}</span>
            <span>{product.volumeMl} ml</span>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-display text-xl sm:text-2xl font-medium text-ivory group-hover:text-gold transition-colors leading-snug">
              {title}
            </h3>
          </Link>

          {subtitle && (
            <p className="text-xs text-sand line-clamp-2 leading-relaxed">{subtitle}</p>
          )}
        </div>

        <div className="pt-3 border-t border-gold/10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-gold">
                {product.price.toLocaleString()} {t.egp}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-sand/70 line-through">
                  {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <p className="text-[11px] text-sand/80">{product.concentration}</p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-gold/35 bg-atelier text-xs font-medium text-ivory hover:bg-gold hover:text-obsidian hover:border-gold disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{outOfStock ? t.outOfStock : t.addToBag}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
