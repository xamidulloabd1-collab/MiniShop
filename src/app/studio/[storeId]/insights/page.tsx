'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { db, Order, Product } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

export default function InsightsPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!storeId) return;
    db.orders.where('storeId').equals(storeId).toArray().then(setOrders);
    db.products.where('storeId').equals(storeId).toArray().then(setProducts);
  }, [storeId]);

  const completedOrders = orders.filter(o => ['completed', 'delivered'].includes(o.status));
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');
  const revenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = completedOrders.length > 0 ? revenue / completedOrders.length : 0;

  const statusData = Object.entries(
    orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayOrders = completedOrders.filter(o => {
      const od = new Date(o.createdAt);
      return od.toDateString() === d.toDateString();
    });
    return {
      day: d.toLocaleDateString('uz-UZ', { weekday: 'short' }),
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
    };
  });

  const topProducts = completedOrders
    .flatMap(o => o.items)
    .reduce((acc, item) => {
      const existing = acc.find(x => x.productId === item.productId);
      if (existing) {
        existing.qty += item.quantity;
        existing.revenue += item.price * item.quantity;
      } else {
        acc.push({ productId: item.productId, name: item.name, qty: item.quantity, revenue: item.price * item.quantity });
      }
      return acc;
    }, [] as { productId: string; name: string; qty: number; revenue: number }[])
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const lowStock = products.filter(p => p.inventory <= p.minStock && p.status === 'active');

  const COLORS = ['#B8C9A3', '#C65D3B', '#D6C5AD', '#171717', '#8B9A75'];

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-10 right-20 opacity-20" />
      </div>
      <div className="relative z-10 max-w-6xl mx-auto">
        <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
        <h1 className="font-serif text-3xl font-bold mt-1 mb-6">Analitika</h1>

        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-obsidian/60">Tushum (tugallangan)</p>
            <p className="font-bold text-2xl tabular mt-1">{formatPrice(revenue)}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-obsidian/60">Buyurtmalar</p>
            <p className="font-bold text-2xl tabular mt-1">{completedOrders.length}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-obsidian/60">O‘rtacha buyurtma</p>
            <p className="font-bold text-2xl tabular mt-1">{formatPrice(Math.round(avgOrderValue))}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-obsidian/60">Bekor qilingan</p>
            <p className="font-bold text-2xl tabular mt-1">{cancelledOrders.length}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="glass-card rounded-xl p-4">
            <h3 className="font-semibold mb-4">7 kunlik tushum</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={last7Days}>
                <XAxis dataKey="day" stroke="#888" fontSize={12} />
                <YAxis stroke="#888" fontSize={12} />
                <Tooltip formatter={(v: number) => formatPrice(v)} contentStyle={{ background: 'rgba(23,23,23,0.9)', border: 'none', borderRadius: 8, color: '#F8F5EF' }} />
                <Line type="monotone" dataKey="revenue" stroke="#C65D3B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card rounded-xl p-4">
            <h3 className="font-semibold mb-4">Buyurtma statuslari</h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-obsidian/50 text-center py-20">Ma’lumot yo‘q</p>}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card rounded-xl p-4">
            <h3 className="font-semibold mb-4">Top mahsulotlar</h3>
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topProducts} layout="vertical">
                  <XAxis type="number" stroke="#888" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#888" fontSize={11} width={100} />
                  <Tooltip formatter={(v: number) => formatPrice(v)} />
                  <Bar dataKey="revenue" fill="#B8C9A3" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-obsidian/50 text-center py-20">Ma’lumot yo‘q</p>}
          </div>

          <div className="glass-card rounded-xl p-4">
            <h3 className="font-semibold mb-4">Kam qolgan zaxira</h3>
            {lowStock.length > 0 ? (
              <div className="space-y-2">
                {lowStock.map(p => (
                  <div key={p.id} className="flex justify-between items-center glass rounded-lg px-3 py-2">
                    <span className="text-sm">{p.name.uz}</span>
                    <span className="text-xs tabular text-clay font-bold">{p.inventory} dona</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-obsidian/50 text-center py-8">Hammasi joyida ✓</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
