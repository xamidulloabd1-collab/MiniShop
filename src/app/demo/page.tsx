'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db, Store, Product } from '@/lib/db';
import { toast } from 'sonner';

const demoProducts = [
  { name: 'Classic Tote', price: 189000, image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400' },
  { name: 'Urban Sneakers', price: 349000, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
  { name: 'Essential Watch', price: 499000, image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400' },
  { name: 'Studio Headphones', price: 299000, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400' },
];

export default function DemoPage() {
  const router = useRouter();

  const createDemo = async () => {
    const storeId = crypto.randomUUID();
    const store: Store = {
      id: storeId,
      name: 'Demo Maison',
      slug: 'demo-maison',
      description: 'Premium fashion va aksessuarlar',
      category: 'Fashion',
      logo: '',
      currency: 'UZS',
      language: 'uz',
      template: 'maison',
      theme: { primary: '#B8C9A3', secondary: '#D6C5AD', accent: '#C65D3B' },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'preview',
    };
    await db.stores.add(store);

    const products: Product[] = demoProducts.map((p) => ({
      id: crypto.randomUUID(),
      storeId,
      name: { uz: p.name, ru: p.name, en: p.name },
      slug: p.name.toLowerCase().replace(/\s+/g, '-'),
      description: { uz: 'Premium sifat', ru: 'Премиум качество', en: 'Premium quality' },
      price: p.price,
      images: [p.image],
      tags: ['premium', 'demo'],
      status: 'active' as const,
      variants: [],
      inventory: 10,
      minStock: 3,
      sku: `DEMO-${Date.now()}-${Math.random()}`,
      createdAt: Date.now(),
    }));
    await db.products.bulkAdd(products);
    toast.success('Demo do‘kon yaratildi!');
    router.push(`/shop/${storeId}`);
  };

  return (
    <main className="min-h-screen relative overflow-hidden p-6 flex items-center justify-center">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-96 h-96 top-10 right-10 opacity-30" />
        <div className="liquid-bubble w-72 h-72 bottom-10 left-10 opacity-25 liquid-bubble-clay" style={{ animationDelay: '3s' }} />
      </div>
      <div className="relative z-10 glass-strong rounded-3xl p-12 max-w-lg text-center">
        <h1 className="font-serif text-4xl font-bold mb-4">Demo do‘kon</h1>
        <p className="text-obsidian/60 dark:text-ivory/60 mb-8">
          4 ta mahsulot bilan tayyor do‘konni sinab ko‘ring
        </p>
        <div className="flex flex-col gap-3">
          <button onClick={createDemo} className="glass-strong rounded-xl py-3 font-semibold hover:scale-[1.02] transition-transform">
            Demo do‘kon yaratish
          </button>
          <Link href="/" className="glass rounded-xl py-2 text-sm">
            ← Bosh sahifa
          </Link>
        </div>
      </div>
    </main>
  );
}
