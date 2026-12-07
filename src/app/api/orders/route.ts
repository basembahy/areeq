import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, isAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required'),
  customerEmail: z.string().trim().email().optional().or(z.literal('')),
  customerPhone: z.string().trim().min(8, 'Valid phone / WhatsApp number is required'),
  shippingAddress: z.string().trim().min(4, 'Delivery address is required'),
  shippingCity: z.string().trim().min(2, 'City / Governorate is required'),
  notes: z.string().trim().optional(),
  paymentMethod: z.enum(['INSTAPAY', 'VODAFONE_CASH', 'COD']),
  paymentAccountUsed: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
      })
    )
    .min(1, 'Order must contain at least one fragrance'),
});

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get('page')) || 1;
    const pageSize = Number(searchParams.get('pageSize')) || 15;
    const search = searchParams.get('search') || '';
    const paymentStatus = searchParams.get('paymentStatus') || 'ALL';
    const status = searchParams.get('status') || 'ALL';

    const admin = isAdminSession(session);
    const mineOnly = searchParams.get('mine') === 'true';

    const result = await DataStore.getOrders({
      userId: !admin || mineOnly ? session.id : undefined,
      page,
      pageSize,
      search: admin ? search : '',
      paymentStatus: admin ? paymentStatus : 'ALL',
      status: admin ? status : 'ALL',
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid order details' },
        { status: 400 }
      );
    }

    const session = getSessionFromRequest(req);
    const order = await DataStore.createOrder({
      ...parsed.data,
      customerEmail: parsed.data.customerEmail || session?.email || 'guest@areeqperfumes.com',
      userId: session?.id,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (err: any) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Could not place order' },
      { status: 400 }
    );
  }
}
