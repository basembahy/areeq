'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Product } from '@/lib/types';
import { CATEGORY_META } from '@/lib/i18n';
import { useLanguage } from '@/components/LanguageContext';
import { useSettings } from '@/components/SettingsContext';
import ProductCard from '@/components/ProductCard';
import Pagination from '@/components/Pagination';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/SocialIcons';

const CATEGORIES = ['ALL', 'OUD_ORIENTAL', 'MEN', 'WOMEN', 'UNISEX', 'GIFT_SETS'] as const;
const PAGE_SIZE = 8;

export default function StoreHomePage() {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const [products, setProducts] = useState<Product[]>([]);
  const [heroFeatured, setHeroFeatured] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const collectionRef = useRef<HTMLElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch featured hero spotlight once
  useEffect(() => {
    fetch('/api/products?featured=true&pageSize=1')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products?.length > 0) {
          setHeroFeatured(data.products[0]);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch paginated catalog
  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: String(PAGE_SIZE),
        category,
        sort,
      });
      if (debouncedSearch) qs.set('search', debouncedSearch);

      const res = await fetch(`/api/products?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  }, [page, category, sort, debouncedSearch]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (collectionRef.current) {
      collectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const cleanWa = (settings.support_whatsapp || '').replace(/[^0-9]/g, '');

  return (
    <div className="bg-obsidian">
      {/* Asymmetric Editorial Hero */}
      <section className="relative border-b border-gold/15 overflow-hidden">
        {/* Subtle warm ambient radial behind the arch crest only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 end-[18%] -translate-y-1/2 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212,168,83,0.45) 0%, rgba(154,114,40,0.12) 45%, transparent 72%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center hero-reveal">
            {/* Editorial Copy */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-3">
                <img
                  src="/assets/areeq-logo.png"
                  alt="Areeq emblem"
                  className="w-11 h-11 rounded-full object-contain"
                />
                <span className="text-sm text-gold font-medium">
                  {lang === 'ar' ? 'دار عريق للعطور الفاخرة' : 'House of Areeq Perfumes'}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-medium text-ivory leading-[1.08] tracking-tight max-w-2xl">
                {lang === 'ar'
                  ? 'عطور شرقية أصيلة تترك أثراً لا يُمحى'
                  : 'Rare oriental extraits composed to linger in memory'}
              </h1>

              <p className="text-base sm:text-lg text-sand leading-relaxed max-w-xl">
                {lang === 'ar'
                  ? 'مجموعة مختارة من أفخم عطور العود المعتّق والعنبر والمسك والورد الدمشقي بتركيز إكستريت دو بارفان، مع شحن سريع لجميع محافظات مصر ودفع مرن عبر إنستا باي وفودافون كاش.'
                  : 'Aged Cambodian oud, golden amber, damask rose, and pure white musk blended in high-concentration extraits. Delivered across Egypt with seamless InstaPay and WhatsApp concierge service.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#collection"
                  className="btn-gold px-7 py-3.5 rounded-md font-semibold text-sm inline-flex items-center justify-center"
                >
                  {lang === 'ar' ? 'تصفح مجموعة العطور' : 'Explore the collection'}
                </a>

                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-md border border-gold/30 bg-velvet text-sm font-medium text-ivory hover:border-gold hover:text-gold inline-flex items-center gap-2 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                    <span>{t.chatWhatsapp}</span>
                  </a>
                )}
              </div>

              {/* Official Social Presence */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-sand border-t border-gold/15 max-w-lg">
                <span>
                  {lang === 'ar' ? 'تابع إصدارات عريق الرسمية:' : 'Follow Areeq official pages:'}
                </span>
                <div className="flex items-center gap-4">
                  {settings.facebook_url && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ivory/85 hover:text-gold transition-colors"
                    >
                      <FacebookIcon className="w-4 h-4 text-gold" />
                      <span>{t.followFacebook}</span>
                    </a>
                  )}
                  {settings.instagram_url && (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ivory/85 hover:text-gold transition-colors"
                    >
                      <InstagramIcon className="w-4 h-4 text-gold" />
                      <span>{t.followInstagram}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Signature Architectural Arch Showcase */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[380px]">
                {/* Outer hairline pointed-arch frame echoing the logo's lotus crest */}
                <div className="areeq-arch p-3 border border-gold/30 bg-velvet">
                  <div className="areeq-arch relative overflow-hidden aspect-[3/4] bg-obsidian border border-gold/20">
                    <img
                      src={
                        heroFeatured?.imageUrls?.[0] || '/assets/products/oud-malaki.jpg'
                      }
                      alt={
                        heroFeatured
                          ? lang === 'ar'
                            ? heroFeatured.titleAr
                            : heroFeatured.titleEn
                          : 'Areeq Signature Fragrance'
                      }
                      className="w-full h-full object-cover object-center"
                    />

                    {/* Subtle dark scrim strictly at bottom for caption legibility */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian via-obsidian/80 to-transparent p-6 pt-16">
                      {heroFeatured && (
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-xs text-gold mb-0.5">
                              {lang === 'ar' ? 'الإصدار المميز' : 'Signature release'}
                            </p>
                            <Link
                              href={`/products/${heroFeatured.slug}`}
                              className="font-display text-2xl font-medium text-ivory hover:text-gold transition-colors block"
                            >
                              {lang === 'ar' ? heroFeatured.titleAr : heroFeatured.titleEn}
                            </Link>
                            <p className="text-xs text-sand mt-0.5">
                              {heroFeatured.volumeMl} ml, {heroFeatured.concentration}
                            </p>
                          </div>
                          <Link
                            href={`/products/${heroFeatured.slug}`}
                            className="px-3.5 py-2 rounded border border-gold/40 bg-obsidian/85 text-xs font-medium text-gold hover:bg-gold hover:text-obsidian transition-colors shrink-0"
                          >
                            {heroFeatured.price.toLocaleString()} {t.egp}
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Refined Areeq circular gold medallion crest nestled cleanly beside the upper arch curve */}
                <div className="hidden sm:flex absolute -top-5 -end-5 w-20 h-20 rounded-full bg-obsidian p-1 border border-gold/45 shadow-2xl items-center justify-center">
                  <img
                    src="/assets/areeq-logo.png"
                    alt="Areeq Perfumes Seal"
                    className="w-full h-full rounded-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Store Catalog with Filtering, Search, Sorting, and Pagination */}
      <section
        id="collection"
        ref={collectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 scroll-mt-24"
      >
        {/* Section Heading + Search & Sort Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-ivory">
              {lang === 'ar' ? 'مجموعة عطور عريق' : 'The perfume collection'}
            </h2>
            <p className="text-sm text-sand max-w-xl">
              {lang === 'ar'
                ? 'تصفح جميع الإصدارات المتاحة في المتجر حسب الفئة أو ابحث بنفحاتك العطرية المفضلة.'
                : 'Browse every fragrance in the house by family, search by scent notes, or sort by price.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-sand absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory placeholder:text-sand/65 focus:border-gold focus:outline-none"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort fragrances"
                className="w-full sm:w-auto ps-9 pe-8 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
              >
                <option value="default">{t.sortDefault}</option>
                <option value="price_asc">{t.sortPriceAsc}</option>
                <option value="price_desc">{t.sortPriceDesc}</option>
                <option value="newest">{t.sortNewest}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gold/15"
          role="tablist"
          aria-label="Fragrance categories"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-md text-xs sm:text-sm whitespace-nowrap transition-colors border ${
                  active
                    ? 'bg-gold text-obsidian border-gold font-semibold'
                    : 'bg-velvet text-ivory/80 border-gold/15 hover:border-gold/45 hover:text-ivory'
                }`}
              >
                {CATEGORY_META[cat][lang]}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-velvet border border-gold/10 overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-atelier" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-atelier rounded" />
                  <div className="h-6 w-3/4 bg-atelier rounded" />
                  <div className="h-4 w-1/2 bg-atelier rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center rounded-lg bg-velvet border border-gold/15 space-y-4">
            <Sparkles className="w-8 h-8 text-gold/50 mx-auto" />
            <p className="text-sm text-sand">{t.noProductsFound}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setSearchInput('');
                setDebouncedSearch('');
                setSort('default');
                setPage(1);
              }}
              className="px-5 py-2.5 rounded-md border border-gold/35 text-xs font-medium text-gold hover:bg-gold hover:text-obsidian transition-colors"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalItems}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* Quiet Atelier Payment & Concierge Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="rounded-lg border border-gold/20 bg-velvet p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-gold/15">
          <div className="space-y-2 md:pe-6">
            <h3 className="font-display text-2xl font-medium text-ivory">
              {lang === 'ar' ? 'دفع سهل عبر إنستا باي' : 'Instant Egyptian payments'}
            </h3>
            <p className="text-sm text-sand leading-relaxed">
              {lang === 'ar'
                ? 'حوّل بسهولة عبر إنستا باي أو فودافون كاش وارفع صورة الإيصال مباشرة في صفحة الطلب، أو اختر الدفع عند الاستلام.'
                : 'Transfer effortlessly with InstaPay or Vodafone Cash and attach your receipt directly on your order page, or pay Cash on Delivery.'}
            </p>
          </div>

          <div className="pt-6 md:pt-0 md:px-6 space-y-2">
            <h3 className="font-display text-2xl font-medium text-ivory">
              {lang === 'ar' ? 'استشارة عطرية عبر واتساب' : 'Personal scent concierge'}
            </h3>
            <p className="text-sm text-sand leading-relaxed">
              {lang === 'ar'
                ? 'هل تبحث عن عطر يناسب ذوقك أو هدية مميزة؟ راسلنا مباشرة على واتساب لنساعدك في اختيار التوليفة المثالية.'
                : 'Unsure between smoky Cambodian oud or velvety musk? Message our concierge directly on WhatsApp for tailored recommendations.'}
            </p>
          </div>

          <div className="pt-6 md:pt-0 md:ps-6 space-y-2">
            <h3 className="font-display text-2xl font-medium text-ivory">
              {lang === 'ar' ? 'شحن لجميع محافظات مصر' : 'Nationwide Egypt delivery'}
            </h3>
            <p className="text-sm text-sand leading-relaxed">
              {lang === 'ar'
                ? `تغليف فاخر وآمن لجميع المحافظات مع شحن مجاني للطلبات التي تتجاوز ${settings.free_shipping_threshold.toLocaleString()} ج.م.`
                : `Protective presentation packaging delivered to your doorstep, with complimentary shipping above ${settings.free_shipping_threshold.toLocaleString()} EGP.`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
