import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission, isAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const productSchema = z.object({
  id: z.string().optional(),
  titleEn: z.string().trim().min(2, 'English title is required'),
  titleAr: z.string().trim().min(1, 'Arabic title is required'),
  slug: z.string().trim().optional(),
  subtitleEn: z.string().trim().optional(),
  subtitleAr: z.string().trim().optional(),
  descriptionEn: z.string().trim().default(''),
  descriptionAr: z.string().trim().default(''),
  category: z.enum(['OUD_ORIENTAL', 'MEN', 'WOMEN', 'UNISEX', 'GIFT_SETS']),
  concentration: z.string().trim().default('Extrait de Parfum'),
  volumeMl: z.coerce.number().int().min(5).max(1000).default(100),
  topNotesEn: z.string().trim().default(''),
  topNotesAr: z.string().trim().default(''),
  heartNotesEn: z.string().trim().default(''),
  heartNotesAr: z.string().trim().default(''),
  baseNotesEn: z.string().trim().default(''),
  baseNotesAr: z.string().trim().default(''),
  imageUrls: z.array(z.string()).default([]),
  price: z.coerce.number().min(0),
  originalPrice: z.coerce.number().min(0).optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get('page')) || 1;
    const pageSize = Number(searchParams.get('pageSize')) || 8;
    const category = searchParams.get('category') || 'ALL';
    const search = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || 'default';
    const featuredParam = searchParams.get('featured');
    const adminParam = searchParams.get('admin') === 'true';

    let includeUnavailable = false;
    if (adminParam) {
      const session = getSessionFromRequest(req);
      includeUnavailable = isAdminSession(session);
    }

    const result = await DataStore.getProductsPaginated({
      page,
      pageSize,
      category,
      search,
      sort,
      featured: featuredParam === 'true' ? true : undefined,
      includeUnavailable,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err: any) {
    console.error('GET /api/products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'products')) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Product management permission required' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid product data' },
        { status: 400 }
      );
    }

    const saved = await DataStore.saveProduct(parsed.data);
    return NextResponse.json({ success: true, product: saved }, { status: 201 });
  } catch (err: any) {
    console.error('POST /api/products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
