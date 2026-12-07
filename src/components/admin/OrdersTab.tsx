'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { useLanguage } from '@/components/LanguageContext';
import Pagination from '@/components/Pagination';
import { WhatsAppIcon } from '@/components/SocialIcons';

export default function OrdersTab({ onChanged }: { onChanged?: () => void }) {
  const { lang, t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('PENDING');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('PENDING_PAYMENT');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: '12',
        status: statusFilter,
        paymentStatus: paymentFilter,
      });
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/orders?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, paymentFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrder = (o: Order) => {
    setActiveOrder(o);
    setEditStatus(o.status);
    setEditPaymentStatus(o.paymentStatus);
    setEditNote(o.adminNote || '');
  };

  const handleUpdateOrder = async (override?: {
    action?: string;
    paymentStatus?: PaymentStatus;
    status?: OrderStatus;
  }) => {
    if (!activeOrder) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${activeOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: override?.action || 'UPDATE_ORDER',
          status: override?.status ?? editStatus,
          paymentStatus: override?.paymentStatus ?? editPaymentStatus,
          adminNote: editNote,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveOrder(data.order);
        setEditStatus(data.order.status);
        setEditPaymentStatus(data.order.paymentStatus);
        await loadOrders();
        onChanged?.();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ivory">
          {lang === 'ar' ? 'إدارة الطلبات والتحويلات' : 'Orders & transfer receipts'}
        </h2>
        <p className="text-xs text-sand mt-0.5">
          {lang === 'ar'
            ? `إجمالي الطلبات: ${total}`
            : `${total} total orders`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-sand absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={lang === 'ar' ? 'رقم الطلب، الاسم، الهاتف...' : 'Order #, customer, phone...'}
            className="w-full ps-10 pe-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory"
        >
          <option value="ALL">All payment states</option>
          <option value="PENDING_PAYMENT">Awaiting transfer</option>
          <option value="PAYMENT_SUBMITTED">Receipt submitted</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2.5 rounded-md bg-velvet border border-gold/20 text-sm text-ivory"
        >
          <option value="ALL">All delivery states</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="rounded-lg border border-gold/20 bg-velvet overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-gold/15 bg-obsidian text-xs text-sand">
            <tr>
              <th className="py-3.5 px-4 text-start font-medium">Order</th>
              <th className="py-3.5 px-4 text-start font-medium">Customer</th>
              <th className="py-3.5 px-4 text-start font-medium">Payment</th>
              <th className="py-3.5 px-4 text-start font-medium">Total</th>
              <th className="py-3.5 px-4 text-start font-medium">Status</th>
              <th className="py-3.5 px-4 text-end font-medium">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sand text-xs">
                  Loading...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sand text-xs">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-atelier/60">
                  <td className="py-3 px-4">
                    <p className="font-mono text-xs font-semibold text-ivory" dir="ltr">
                      #{o.orderNumber}
                    </p>
                    <p className="text-[11px] text-sand">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-ivory">{o.customerName}</p>
                    <p className="text-xs text-sand" dir="ltr">
                      {o.customerPhone} ({o.shippingCity})
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="text-ivory">{o.paymentMethod}</p>
                    <p
                      className={
                        o.paymentStatus === 'APPROVED'
                          ? 'text-emerald-300'
                          : o.paymentStatus === 'PAYMENT_SUBMITTED'
                            ? 'text-sky-300'
                            : o.paymentStatus === 'REJECTED'
                              ? 'text-red-300'
                              : 'text-amber-300'
                      }
                    >
                      {o.paymentStatus}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-medium text-gold whitespace-nowrap">
                    {o.totalAmount.toLocaleString()} {t.egp}
                  </td>
                  <td className="py-3 px-4 text-xs text-ivory">{o.status}</td>
                  <td className="py-3 px-4 text-end">
                    <button
                      type="button"
                      onClick={() => openOrder(o)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/25 text-xs text-gold hover:bg-gold hover:text-obsidian transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review</span>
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

      {/* Order detail modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-velvet border border-gold/30 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gold/15 pb-4">
              <div>
                <h3 className="font-display text-2xl text-ivory" dir="ltr">
                  #{activeOrder.orderNumber}
                </h3>
                <p className="text-xs text-sand">{activeOrder.customerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="p-1.5 text-sand hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded bg-obsidian border border-gold/15 space-y-1">
                <p className="text-sand">Contact & Delivery</p>
                <p className="text-ivory font-medium" dir="ltr">{activeOrder.customerPhone}</p>
                <p className="text-ivory">{activeOrder.shippingCity} — {activeOrder.shippingAddress}</p>
                {activeOrder.notes && <p className="text-gold">Note: {activeOrder.notes}</p>}
              </div>
              <div className="p-3.5 rounded bg-obsidian border border-gold/15 space-y-1">
                <p className="text-sand">Payment Details</p>
                <p className="text-ivory font-medium">{activeOrder.paymentMethod}</p>
                {activeOrder.paymentAccountUsed && (
                  <p className="text-gold font-mono" dir="ltr">To: {activeOrder.paymentAccountUsed}</p>
                )}
                {activeOrder.paymentSenderPhoneOrAccount && (
                  <p className="text-sand" dir="ltr">From: {activeOrder.paymentSenderPhoneOrAccount}</p>
                )}
                <p className="text-ivory font-semibold">
                  Total: {activeOrder.totalAmount.toLocaleString()} {t.egp}
                </p>
              </div>
            </div>

            {activeOrder.paymentProofImage && (
              <div className="p-4 rounded bg-obsidian border border-gold/20 space-y-2">
                <p className="text-xs text-gold font-medium">Uploaded Transfer Receipt</p>
                <a href={activeOrder.paymentProofImage} target="_blank" rel="noopener noreferrer">
                  <img
                    src={activeOrder.paymentProofImage}
                    alt="Receipt"
                    className="max-h-72 rounded border border-gold/20 object-contain"
                  />
                </a>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleUpdateOrder({ action: 'APPROVE_PAYMENT' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve payment</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleUpdateOrder({ action: 'REJECT_PAYMENT' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-red-800 hover:bg-red-700 text-white text-xs font-medium"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject receipt</span>
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs text-sand">Items</p>
              <div className="divide-y divide-gold/10 rounded bg-obsidian border border-gold/15 px-3">
                {activeOrder.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between text-xs">
                    <span className="text-ivory">
                      {item.productTitle} ({item.volumeMl}ml) × {item.quantity}
                    </span>
                    <span className="text-gold font-medium">
                      {(item.unitPrice * item.quantity).toLocaleString()} {t.egp}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-sand block mb-1">Order status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                  className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-sand block mb-1">Payment status</label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                >
                  <option value="PENDING_PAYMENT">Awaiting transfer</option>
                  <option value="PAYMENT_SUBMITTED">Receipt submitted</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-sand block mb-1">Note for customer (shown on tracking page)</label>
              <textarea
                rows={2}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Courier tracking info or transfer clarification..."
                className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gold/15">
              <a
                href={`https://wa.me/${activeOrder.customerPhone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-emerald-500/40 text-emerald-300 text-xs hover:bg-emerald-950/50"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp customer</span>
              </a>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleUpdateOrder()}
                className="btn-gold px-5 py-2.5 rounded-md text-xs font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save order changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
