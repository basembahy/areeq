'use client';

import React from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from './CartContext';
import { useLanguage } from './LanguageContext';
import { useSettings } from './SettingsContext';
import { WhatsAppIcon } from './SocialIcons';

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeItem, subtotal } = useCart();
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  if (!drawerOpen) return null;

  const shippingFee =
    subtotal === 0 || subtotal >= settings.free_shipping_threshold ? 0 : settings.shipping_fee;
  const total = subtotal + shippingFee;
  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');

  const buildWhatsappOrderLink = () => {
    const lines = items.map(
      (i) =>
        `- ${lang === 'ar' ? i.product.titleAr : i.product.titleEn} (${i.product.volumeMl}ml) x${i.quantity} = ${(
          i.product.price * i.quantity
        ).toLocaleString()} EGP`
    );
    const msg =
      lang === 'ar'
        ? `مرحباً عريق للعطور، أرغب في طلب العطور التالية:\n${lines.join('\n')}\nالإجمالي: ${total.toLocaleString()} ج.م`
        : `Hello Areeq Perfumes, I would like to order:\n${lines.join('\n')}\nTotal: ${total.toLocaleString()} EGP`;
    return `https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-velvet border-s border-gold/20 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gold/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-gold" />
            <h2 className="font-display text-2xl font-medium text-ivory">{t.bag}</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-md text-sand hover:text-ivory hover:bg-atelier transition-colors"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <ShoppingBag className="w-12 h-12 text-gold/35 mx-auto" />
              <p className="text-sm text-sand">{t.cartEmpty}</p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-5 py-2.5 rounded-md border border-gold/40 text-xs font-medium text-gold hover:bg-gold/10 transition-colors"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 p-3.5 rounded-lg bg-obsidian border border-gold/15"
              >
                <img
                  src={item.product.imageUrls[0] || '/assets/products/oud-malaki.jpg'}
                  alt={lang === 'ar' ? item.product.titleAr : item.product.titleEn}
                  className="w-20 h-24 rounded object-cover shrink-0 bg-atelier"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-medium text-ivory truncate">
                      {lang === 'ar' ? item.product.titleAr : item.product.titleEn}
                    </h3>
                    <p className="text-xs text-sand">
                      {item.product.volumeMl} ml, {item.product.concentration}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-semibold text-gold">
                      {(item.product.price * item.quantity).toLocaleString()} {t.egp}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 rounded border border-gold/20 flex items-center justify-center text-ivory hover:border-gold"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-ivory">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 rounded border border-gold/20 flex items-center justify-center text-ivory hover:border-gold"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="w-7 h-7 rounded text-sand hover:text-red-400 flex items-center justify-center ms-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer totals */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-gold/15 bg-obsidian space-y-4">
            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between text-base font-semibold text-ivory pt-2 border-t border-gold/15">
                <span>{t.total}</span>
                <span className="text-gold">
                  {total.toLocaleString()} {t.egp}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="btn-gold w-full py-3.5 rounded-md font-semibold text-sm flex items-center justify-center"
              >
                {t.checkout}
              </Link>

              {cleanWa && (
                <a
                  href={buildWhatsappOrderLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-md border border-emerald-500/35 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/60 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>{t.whatsappOrder}</span>
                </a>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
