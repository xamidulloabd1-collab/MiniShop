'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, ShoppingBag, ArrowLeft, Minus, Plus } from 'lucide-react';
import { db, Product } from '@/lib/db';
import { useCartStore, useFavoritesStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { ProductImage } from '@/components/store/ProductImage';
import { toast } from 'sonner';

export default function ProductPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const productId = params.productId as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  const addItem = useCartStore(s => s.addItem);
  const { toggle, getFavorites } = useFavoritesStore();
  const favorites = getFavorites(storeId);

  useEffect(() => {
    db.products.get(productId).then(p => setProduct(p || null));
  }, [productId]);

  if (!product) return <div className="p-8">Yuklanmoqda...</div>;

  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <Link href={`/shop/${storeId}`} className="text-sm text-obsidian/60 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Orqaga
        </Link>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="glass-card rounded-2xl overflow-hidden aspect-square">
              {product.images[0] ? (
                <ProductImage src={product.images[0]} alt={product.name.uz} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {product.images.map((img, i) => (
                  <div key={i} className="glass rounded-lg overflow-hidden aspect-square">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 className="font-serif text-3xl font-bold mb-2">{product.name.uz}</h1>
            <div className="flex items-center gap-3 mb-4">
              <span className="font-serif text-2xl font-bold tabular">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <>
                  <span className="text-sm line-through text-obsidian/40 tabular">{formatPrice(product.compareAtPrice)}</span>
                  <span className="text-xs bg-clay text-white rounded px-2 py-0.5">−{discount}%</span>
                </>
              )}
            </div>

            <p className="text-sm text-obsidian/70 mb-4">{product.description.uz}</p>

            {product.variants.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium mb-2">Variant:</p>
                <div className="flex gap-2 flex-wrap">
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`glass rounded-lg px-3 py-1.5 text-sm ${selectedVariant === v.id ? 'ring-2 ring-clay' : ''}`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm">Miqdor:</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="glass p-1.5 rounded"><Minus className="w-3 h-3" /></button>
                <span className="w-8 text-center tabular">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="glass p-1.5 rounded"><Plus className="w-3 h-3" /></button>
              </div>
            </div>

            <p className="text-xs text-obsidian/50 mb-4">
              Zaxirada: {product.inventory} dona
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  addItem({ storeId, productId: product.id, variantId: selectedVariant || undefined, name: product.name.uz, price: product.price, image: product.images[0] || '', quantity });
                  toast.success('Savatga qo‘shildi');
                }}
                disabled={product.inventory === 0}
                className="flex-1 glass-strong rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" /> Savatga qo‘shish
              </button>
              <button
                onClick={() => toggle(storeId, product.id)}
                className="glass rounded-xl px-4"
              >
                <Heart className={`w-5 h-5 ${favorites.includes(product.id) ? 'fill-clay text-clay' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
