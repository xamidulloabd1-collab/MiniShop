'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, ShoppingBag, ArrowLeft } from 'lucide-react';
import { db, Product } from '@/lib/db';
import { useFavoritesStore, useCartStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { ProductImage } from '@/components/store/ProductImage';
import { toast } from 'sonner';

export default function FavoritesPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const { getFavorites, toggle } = useFavoritesStore();
  const addItem = useCartStore(s => s.addItem);
  const [products, setProducts] = useState<Product[]>([]);
  const favorites = getFavorites(storeId);

  useEffect(() => {
    if (!storeId) return;
    db.products.where('storeId').equals(storeId).toArray().then(all => {
      setProducts(all.filter(p => favorites.includes(p.id)));
    });
  }, [storeId, favorites.length]);

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <Link href={`/shop/${storeId}`} className="text-sm text-obsidian/60 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Orqaga
        </Link>
        <h1 className="font-serif text-3xl font-bold mb-6 flex items-center gap-2">
          <Heart className="w-6 h-6 fill-clay text-clay" /> Sevimlilar
        </h1>

        {products.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-obsidian/60">Sevimli mahsulotlar yo‘q</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map(p => (
              <div key={p.id} className="glass-card rounded-2xl overflow-hidden">
                <div className="aspect-square bg-sand/30 relative">
                  {p.images[0] && <ProductImage src={p.images[0]} alt={p.name.uz} className="w-full h-full object-cover" />}
                  <button onClick={() => toggle(storeId, p.id)} className="absolute top-2 right-2 glass p-1.5 rounded-full">
                    <Heart className="w-4 h-4 fill-clay text-clay" />
                  </button>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{p.name.uz}</p>
                  <p className="font-semibold text-sm tabular mt-1">{formatPrice(p.price)}</p>
                  <button
                    onClick={() => { addItem({ storeId, productId: p.id, name: p.name.uz, price: p.price, image: p.images[0] || '', quantity: 1 }); toast.success('Savatga qo‘shildi'); }}
                    className="mt-2 w-full glass rounded-lg py-1.5 text-xs flex items-center justify-center gap-1"
                  >
                    <ShoppingBag className="w-3 h-3" /> Savatga
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
