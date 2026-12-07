import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { getSessionFromRequest, hasPermission } from '@/lib/auth';
import { OrderStatus, PaymentStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await DataStore.getOrderByIdOrNumber(params.id);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, order });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const action = String(body.action || '');

    // Customer uploading payment transfer screenshot
    if (action === 'UPLOAD_PROOF') {
      const proofImage = String(body.paymentProofImage || '').trim();
      if (!proofImage.startsWith('/uploads/payments/')) {
        return NextResponse.json(
          { success: false, error: 'Valid payment receipt upload is required' },
          { status: 400 }
        );
      }

      const existing = await DataStore.getOrderByIdOrNumber(params.id);
      if (!existing) {
        return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
      }
      if (existing.paymentStatus === 'APPROVED') {
        return NextResponse.json(
          { success: false, error: 'Payment has already been approved for this order.' },
          { status: 400 }
        );
      }

      const updated = await DataStore.updateOrderPaymentProof(
        existing.id,
        proofImage,
        body.senderNote
      );
      return NextResponse.json({ success: true, order: updated });
    }

    // All other order mutations require Admin authorization
    const session = getSessionFromRequest(req);
    if (!hasPermission(session, 'orders')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Order management permission required' },
        { status: 403 }
      );
    }

    const allowedPayStatuses: PaymentStatus[] = [
      'PENDING_PAYMENT',
      'PAYMENT_SUBMITTED',
      'APPROVED',
      'REJECTED',
    ];
    const allowedOrderStatuses: OrderStatus[] = [
      'PENDING',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ];

    let paymentStatus: PaymentStatus | undefined;
    let status: OrderStatus | undefined;

    if (action === 'APPROVE_PAYMENT') {
      paymentStatus = 'APPROVED';
      status = 'PROCESSING';
    } else if (action === 'REJECT_PAYMENT') {
      paymentStatus = 'REJECTED';
    } else {
      if (body.paymentStatus && allowedPayStatuses.includes(body.paymentStatus)) {
        paymentStatus = body.paymentStatus;
      }
      if (body.status && allowedOrderStatuses.includes(body.status)) {
        status = body.status;
      }
    }

    const updated = await DataStore.updateOrderAdmin(params.id, {
      paymentStatus,
      status,
      adminNote: body.adminNote !== undefined ? String(body.adminNote) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    console.error('PATCH /api/orders/[id] error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
