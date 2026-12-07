import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product =
      (await DataStore.getProductBySlug(params.id)) ||
      (await DataStore.getProductById(params.id));
    if (!product) {
      return NextResponse.json({ success: false, error: 'Perfume not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, product });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'products')) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Product management permission required' },
      { status: 403 }
    );
  }

  try {
    const existing = await DataStore.getProductById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Perfume not found' }, { status: 404 });
    }

    const body = await req.json();
    const updated = await DataStore.saveProduct({ ...existing, ...body, id: params.id });
    return NextResponse.json({ success: true, product: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'products')) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Product management permission required' },
      { status: 403 }
    );
  }

  try {
    const deleted = await DataStore.deleteProduct(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Perfume not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
