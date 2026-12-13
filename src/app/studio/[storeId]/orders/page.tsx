'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Order, OrderStatus, db } from '@/lib/db';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { ChevronDown } from 'lucide-react';

const statusColors: Record<OrderStatus, string> = {
  new: 'bg-blue-500/20 text-blue-600 dark:text-blue-300',
  confirmed: 'bg-olive/30 text-olive-700 dark:text-olive-300',
  processing: 'bg-yellow-500/20 text-yellow-700',
  packed: 'bg-orange-500/20 text-orange-700',
  shipped: 'bg-purple-500/20 text-purple-700',
  delivered: 'bg-green-500/20 text-green-700',
  completed: 'bg-emerald-500/20 text-emerald-700',
  cancelled: 'bg-red-500/20 text-red-700',
  returned: 'bg-gray-500/20 text-gray-700',
};

const statusFlow: Record<OrderStatus, OrderStatus[]> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['completed', 'returned'],
  completed: ['returned'],
  cancelled: [],
  returned: [],
};

export default function OrdersPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = () => db.orders.where('storeId').equals(storeId).reverse().sortBy('createdAt').then(setOrders);

  useEffect(() => { if (storeId) load(); }, [storeId]);

  const updateStatus = async (order: Order, newStatus: OrderStatus) => {
    if (!confirm(`Statusni "${newStatus}" ga o‘zgartirishni tasdiqlaysizmi?`)) return;
    try {
      await db.transaction('rw', [db.orders, db.products], async () => {
        await db.orders.update(order.id, { status: newStatus, updatedAt: Date.now() });
        if (newStatus === 'cancelled' && order.status !== 'cancelled') {
          for (const item of order.items) {
            const product = await db.products.get(item.productId);
            if (product) {
              await db.products.update(item.productId, { inventory: product.inventory + item.quantity });
            }
          }
        }
      });
      toast.success('Status yangilandi');
      load();
    } catch {
      toast.error('Xatolik');
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const statuses: (OrderStatus | 'all')[] = ['all', 'new', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed', 'cancelled', 'returned'];

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-64 h-64 top-10 right-10 opacity-20" />
      </div>
      <div className="relative z-10 max-w-5xl mx-auto">
        <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
        <h1 className="font-serif text-3xl font-bold mt-1 mb-6">Buyurtmalar</h1>

        <div className="flex flex-wrap gap-2 mb-4">
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`glass rounded-full px-3 py-1 text-xs ${filter === s ? 'ring-2 ring-clay' : ''}`}
            >
              {s}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-obsidian/60">Buyurtmalar yo‘q</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => (
              <motion.div key={order.id} layout className="glass-card rounded-xl p-4">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold tabular">{order.orderNumber}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${statusColors[order.status]}`}>{order.status}</span>
                    </div>
                    <p className="text-sm text-obsidian/60 mt-1">{order.customerName} • {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold tabular">{formatPrice(order.total)}</p>
                    <ChevronDown className={`w-4 h-4 mt-1 transition-transform ${expanded === order.id ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {expanded === order.id && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="space-y-2 mb-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>{item.name} × {item.quantity}</span>
                          <span className="tabular">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm text-obsidian/60 pt-2 border-t border-white/5">
                        <span>Yetkazish: {order.shippingMethod}</span>
                        <span className="tabular">{formatPrice(order.shipping)}</span>
                      </div>
                    </div>
                    {statusFlow[order.status].length > 0 && (
                      <div>
                        <p className="text-xs text-obsidian/60 mb-2">Statusni o‘zgartirish:</p>
                        <div className="flex flex-wrap gap-2">
                          {statusFlow[order.status].map(s => (
                            <button
                              key={s}
                              onClick={() => updateStatus(order, s)}
                              className="glass rounded-lg px-3 py-1 text-xs hover:bg-white/20"
                            >
                              → {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
