'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, ShoppingBag, Plus, Minus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore, useCartTotal } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { ProductImage } from './ProductImage';

export function CartDrawer({ storeId, open, onClose }: { storeId: string; open: boolean; onClose: () => void }) {
  const { items, removeItem, updateQuantity } = useCartStore();
  const total = useCartTotal();
  const storeItems = items.filter(i => i.storeId === storeId);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-ivory dark:bg-obsidian z-[101] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> Savat</h2>
              <button onClick={onClose} className="glass p-2 rounded-lg"><X className="w-4 h-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {storeItems.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-obsidian/60">Savat bo‘sh</p>
                </div>
              ) : (
                storeItems.map(item => (
                  <div key={item.id} className="glass rounded-xl p-3 flex gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-sand/30 flex-shrink-0">
                      {item.image ? <ProductImage src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      <p className="text-sm tabular text-obsidian/60">{formatPrice(item.price)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="glass p-1 rounded"><Minus className="w-3 h-3" /></button>
                        <span className="w-6 text-center text-sm tabular">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="glass p-1 rounded"><Plus className="w-3 h-3" /></button>
                        <button onClick={() => removeItem(item.id)} className="ml-auto"><Trash2 className="w-3 h-3 text-clay" /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {storeItems.length > 0 && (
              <div className="p-4 border-t border-white/10">
                <div className="flex justify-between mb-3 font-bold text-lg">
                  <span>Jami:</span>
                  <span className="tabular">{formatPrice(total)}</span>
                </div>
                <Link href={`/shop/${storeId}/checkout`} onClick={onClose} className="block w-full glass-strong rounded-xl py-3 text-center font-semibold">
                  Buyurtma berish
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
