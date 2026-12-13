'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Search, Trash2, Edit3 } from 'lucide-react';
import { db, Product } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProductsPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');

  const load = () => db.products.where('storeId').equals(storeId).toArray().then(setProducts);

  useEffect(() => { if (storeId) load(); }, [storeId]);

  const handleDelete = async (id: string) => {
    if (!confirm('Mahsulotni o‘chirishni tasdiqlaysizmi?')) return;
    await db.products.delete(id);
    toast.success('O‘chirildi');
    load();
  };

  const filtered = products.filter(p =>
    p.name.uz.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-64 h-64 top-10 right-20 opacity-20" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
            <h1 className="font-serif text-3xl font-bold mt-1">Mahsulotlar</h1>
          </div>
          <Link href={`/studio/${storeId}/products/new`} className="glass-strong rounded-lg px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Yangi mahsulot
          </Link>
        </div>

        <div className="glass-card rounded-xl p-3 mb-4 flex items-center gap-2">
          <Search className="w-4 h-4 text-obsidian/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Qidirish..."
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-obsidian/60">Mahsulotlar topilmadi</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl overflow-hidden group"
              >
                <div className="aspect-square bg-sand/30 relative">
                  {p.images[0] ? (
                    <img src={p.images[0]} alt={p.name.uz} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-obsidian/30 text-4xl">
                      📦
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/studio/${storeId}/products/${p.id}`}
                      className="glass p-1.5 rounded-lg"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Link>
                    <button onClick={() => handleDelete(p.id)} className="glass p-1.5 rounded-lg">
                      <Trash2 className="w-3.5 h-3.5 text-clay" />
                    </button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm truncate">{p.name.uz}</p>
                  <p className="text-xs tabular text-obsidian/60 mt-1">{formatPrice(p.price)}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${p.status === 'active' ? 'bg-olive/30' : 'bg-sand/30'}`}>
                      {p.status}
                    </span>
                    <span className="text-xs tabular text-obsidian/50">{p.inventory} dona</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
