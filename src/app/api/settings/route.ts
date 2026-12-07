import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await DataStore.getSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!hasPermission(session, 'settings')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Settings management permission required' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const updated = await DataStore.updateSettings({
      store_name_en: body.store_name_en,
      store_name_ar: body.store_name_ar,
      instapay_accounts: Array.isArray(body.instapay_accounts)
        ? body.instapay_accounts
        : undefined,
      vodafone_cash_numbers: Array.isArray(body.vodafone_cash_numbers)
        ? body.vodafone_cash_numbers
        : undefined,
      cod_enabled: typeof body.cod_enabled === 'boolean' ? body.cod_enabled : undefined,
      shipping_fee:
        body.shipping_fee !== undefined ? Math.max(0, Number(body.shipping_fee) || 0) : undefined,
      free_shipping_threshold:
        body.free_shipping_threshold !== undefined
          ? Math.max(0, Number(body.free_shipping_threshold) || 0)
          : undefined,
      support_phone: body.support_phone,
      support_whatsapp: body.support_whatsapp,
      facebook_url: body.facebook_url,
      instagram_url: body.instagram_url,
      store_address_en: body.store_address_en,
      store_address_ar: body.store_address_ar,
      announcement_en: body.announcement_en,
      announcement_ar: body.announcement_ar,
    });
    return NextResponse.json({ success: true, settings: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
