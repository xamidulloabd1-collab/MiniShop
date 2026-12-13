'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';
import { useCartStore, useCartTotal } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

export default function CartPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  const { items, removeItem, updateQuantity, clearCart } = useCartStore();
  const total = useCartTotal();

  const storeItems = items.filter(i => i.storeId === storeId);

  if (storeItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <ShoppingBagIcon />
        <p className="text-obsidian/60 mt-4">Savat bo‘sh</p>
        <Link href={`/shop/${storeId}`} className="glass rounded-lg px-4 py-2 text-sm mt-4">
          Xaridni davom ettirish
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <Link href={`/shop/${storeId}`} className="text-sm text-obsidian/60 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Orqaga
        </Link>
        <h1 className="font-serif text-3xl font-bold mb-6">Savat</h1>

        <div className="glass-card rounded-2xl p-4 space-y-3">
          {storeItems.map((item) => (
            <div key={item.id} className="flex gap-3 items-center">
              <div className="w-16 h-16 rounded-lg bg-sand/30 overflow-hidden flex-shrink-0">
                {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.name}</p>
                <p className="text-sm tabular text-obsidian/60">{formatPrice(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="glass p-1 rounded">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-sm tabular">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="glass p-1 rounded">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <button onClick={() => removeItem(item.id)} className="p-2">
                <Trash2 className="w-4 h-4 text-clay" />
              </button>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-4 mt-4">
          <div className="flex items-center justify-between text-lg font-bold">
            <span>Jami:</span>
            <span className="tabular">{formatPrice(total)}</span>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={clearCart} className="glass rounded-lg px-4 py-2 text-sm">Tozalash</button>
          <button
            onClick={() => router.push(`/shop/${storeId}/checkout`)}
            className="flex-1 glass-strong rounded-xl py-3 font-semibold hover:scale-[1.01] transition-transform"
          >
            Buyurtma berish
          </button>
        </div>
      </div>
    </div>
  );
}

function ShoppingBagIcon() {
  return <div className="text-6xl">🛒</div>;
}
