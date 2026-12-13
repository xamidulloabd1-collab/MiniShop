'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Palette, BarChart3, ArrowRight, Plus, AlertTriangle } from 'lucide-react';
import { db, Store, Product, Order } from '@/lib/db';
import { formatPrice } from '@/lib/utils';

export default function StoreDashboard() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!storeId) return;
    db.stores.get(storeId).then(s => setStore(s || null));
    db.products.where('storeId').equals(storeId).toArray().then(setProducts);
    db.orders.where('storeId').equals(storeId).reverse().sortBy('createdAt').then(setOrders);
  }, [storeId]);

  if (!store) return <div className="p-8">Yuklanmoqda...</div>;

  const lowStock = products.filter(p => p.inventory <= p.minStock && p.status === 'active');
  const pendingOrders = orders.filter(o => o.status === 'new' || o.status === 'confirmed');
  const totalRevenue = orders
    .filter(o => o.status === 'completed' || o.status === 'delivered')
    .reduce((sum, o) => sum + o.total, 0);

  const navItems = [
    { href: `/studio/${storeId}/products`, label: 'Mahsulotlar', icon: Package, count: products.length },
    { href: `/studio/${storeId}/orders`, label: 'Buyurtmalar', icon: ShoppingCart, count: pendingOrders.length },
    { href: `/designer/${storeId}`, label: 'Dizayner', icon: Palette, count: null },
    { href: `/studio/${storeId}/insights`, label: 'Analitika', icon: BarChart3, count: null },
  ];

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-10 right-10 opacity-20" />
        <div className="liquid-bubble w-96 h-96 bottom-10 left-10 opacity-15" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/studio" className="text-sm text-obsidian/60 dark:text-ivory/60 hover:underline">← Studio</Link>
            <h1 className="font-serif text-4xl font-bold mt-1">{store.name}</h1>
          </div>
          <Link
            href={`/shop/${storeId}`}
            target="_blank"
            className="glass rounded-lg px-4 py-2 text-sm flex items-center gap-2"
          >
            Vitrinani ko‘rish <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-card rounded-2xl p-5 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <item.icon className="w-6 h-6 text-clay" />
                  {item.count !== null && item.count > 0 && (
                    <span className="glass rounded-full px-2 py-0.5 text-xs font-semibold">{item.count}</span>
                  )}
                </div>
                <p className="font-semibold">{item.label}</p>
              </motion.div>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-medium text-obsidian/60 dark:text-ivory/60 mb-2">Jami tushum (demo)</h3>
            <p className="font-serif text-3xl font-bold tabular">{formatPrice(totalRevenue)}</p>
            <p className="text-xs text-obsidian/40 mt-2">{orders.length} buyurtma</p>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-medium text-obsidian/60 dark:text-ivory/60 mb-2">Kutilayotgan buyurtmalar</h3>
            <p className="font-serif text-3xl font-bold tabular">{pendingOrders.length}</p>
            <Link href={`/studio/${storeId}/orders`} className="text-xs text-clay mt-2 inline-block hover:underline">
              Ko‘rib chiqish →
            </Link>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-medium text-obsidian/60 dark:text-ivory/60 mb-2">Kam qolgan zaxira</h3>
            <p className="font-serif text-3xl font-bold tabular">{lowStock.length}</p>
            {lowStock.length > 0 && (
              <p className="text-xs text-clay mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Diqqat talab qiladi
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl font-bold">Mahsulotlar</h2>
            <Link href={`/studio/${storeId}/products/new`} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1">
              <Plus className="w-4 h-4" /> Qo‘shish
            </Link>
          </div>
          {products.length === 0 ? (
            <p className="text-obsidian/60 dark:text-ivory/60 text-sm">Hali mahsulotlar yo‘q. Birinchisini qo‘shing!</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {products.slice(0, 8).map(p => (
                <Link key={p.id} href={`/studio/${storeId}/products/${p.id}`}>
                  <div className="glass rounded-xl p-3 hover:scale-105 transition-transform cursor-pointer">
                    <div className="aspect-square bg-sand/30 rounded-lg mb-2 overflow-hidden">
                      {p.images[0] && <img src={p.images[0]} alt={p.name.uz} className="w-full h-full object-cover" />}
                    </div>
                    <p className="text-sm font-medium truncate">{p.name.uz}</p>
                    <p className="text-xs tabular text-obsidian/60">{formatPrice(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
