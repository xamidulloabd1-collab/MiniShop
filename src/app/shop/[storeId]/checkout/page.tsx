'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { db, Order, ShippingMethod, Promotion } from '@/lib/db';
import { useCartStore, useCartTotal } from '@/lib/store';
import { formatPrice, generateOrderNumber, validatePromoCode, calculateDiscount } from '@/lib/utils';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  const { items, clearCart } = useCartStore();
  const total = useCartTotal();
  const storeItems = items.filter(i => i.storeId === storeId);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [shipping, setShipping] = useState<ShippingMethod[]>([]);
  const [selectedShipping, setSelectedShipping] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on delivery');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!storeId) return;
    db.shippingMethods.where('storeId').equals(storeId).toArray().then(methods => {
      if (methods.length === 0) {
        const defaults: ShippingMethod[] = [
          { id: crypto.randomUUID(), storeId, name: 'Standart yetkazish', price: 20000, estimatedDays: '2-3 kun', active: true },
          { id: crypto.randomUUID(), storeId, name: 'Ekspress', price: 50000, estimatedDays: '1 kun', active: true },
          { id: crypto.randomUUID(), storeId, name: 'O‘zi olib ketish', price: 0, estimatedDays: 'Bugun', active: true },
        ];
        db.shippingMethods.bulkAdd(defaults);
        setShipping(defaults);
        setSelectedShipping(defaults[0].id);
      } else {
        setShipping(methods);
        setSelectedShipping(methods[0]?.id || '');
      }
    });
  }, [storeId]);

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    const promo = await db.promotions.where({ storeId, code: promoCode.toUpperCase() }).first();
    if (!promo) { toast.error('Promo kod topilmadi'); return; }
    const v = validatePromoCode(promo, total);
    if (!v.valid) { toast.error(v.error); return; }
    setAppliedPromo(promo);
    toast.success('Promo kod qo‘llanildi!');
  };

  const removePromo = () => { setAppliedPromo(null); setPromoCode(''); };

  const selectedMethod = shipping.find(s => s.id === selectedShipping);
  const shippingCost = selectedMethod?.price || 0;
  let discount = 0;
  if (appliedPromo) {
    const d = calculateDiscount(total, appliedPromo.type, appliedPromo.value);
    discount = d.discount;
  }
  const finalTotal = Math.max(0, total - discount + shippingCost);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) { toast.error('Barcha maydonlarni to‘ldiring'); return; }
    if (storeItems.length === 0) { toast.error('Savat bo‘sh'); return; }
    setIsSubmitting(true);

    try {
      const order: Order = {
        id: crypto.randomUUID(),
        storeId,
        orderNumber: generateOrderNumber(),
        customerName: name,
        customerPhone: phone,
        items: storeItems.map(i => ({
          productId: i.productId, variantId: i.variantId,
          quantity: i.quantity, price: i.price, name: i.name, image: i.image,
        })),
        subtotal: total, discount, shipping: shippingCost, total: finalTotal,
        promoCode: appliedPromo?.code, shippingMethod: selectedMethod?.name || '',
        paymentMethod, status: 'new', paymentStatus: 'unpaid', notes: '',
        createdAt: Date.now(), updatedAt: Date.now(),
      };

      await db.transaction('rw', [db.orders, db.products, db.promotions], async () => {
        await db.orders.add(order);
        for (const item of storeItems) {
          const product = await db.products.get(item.productId);
          if (product) {
            await db.products.update(item.productId, { inventory: Math.max(0, product.inventory - item.quantity) });
          }
        }
        if (appliedPromo) {
          await db.promotions.update(appliedPromo.id, { uses: appliedPromo.uses + 1 });
        }
      });

      clearCart();
      toast.success('Buyurtma qabul qilindi!');
      router.push(`/shop/${storeId}?order=${order.orderNumber}`);
    } catch (err) {
      toast.error('Xatolik yuz berdi');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="font-serif text-3xl font-bold mb-6">Buyurtma berish</h1>
        <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="space-y-4">
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold">Ma’lumotlar</h2>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ismingiz *" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Telefon *" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-2">
            <h2 className="font-semibold mb-2">Promo kod</h2>
            {appliedPromo ? (
              <div className="flex items-center justify-between glass rounded-lg p-2">
                <span className="font-mono text-sm">{appliedPromo.code} ✓</span>
                <button type="button" onClick={removePromo} className="text-xs text-clay">O‘chirish</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="Kod" className="flex-1 glass rounded-lg px-3 py-2 bg-transparent text-sm uppercase" />
                <button type="button" onClick={applyPromo} className="glass rounded-lg px-3 py-2 text-sm">Qo‘llash</button>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-2">
            <h2 className="font-semibold mb-2">Yetkazish</h2>
            {shipping.map(s => (
              <label key={s.id} className={`flex items-center justify-between p-3 rounded-lg cursor-pointer ${selectedShipping === s.id ? 'bg-olive/20 ring-1 ring-olive' : 'glass'}`}>
                <div className="flex items-center gap-2">
                  <input type="radio" checked={selectedShipping === s.id} onChange={() => setSelectedShipping(s.id)} />
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-obsidian/60">{s.estimatedDays}</p>
                  </div>
                </div>
                <span className="text-sm tabular">{s.price === 0 ? 'Bepul' : formatPrice(s.price)}</span>
              </label>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-2">
            <h2 className="font-semibold mb-2">To‘lov usuli (demo)</h2>
            {['Cash on delivery', 'Card payment', 'Bank transfer'].map(m => (
              <label key={m} className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer ${paymentMethod === m ? 'bg-olive/20 ring-1 ring-olive' : 'glass'}`}>
                <input type="radio" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                <span className="text-sm">{m} (demo)</span>
              </label>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-1">
            <div className="flex justify-between text-sm"><span>Mahsulotlar:</span><span className="tabular">{formatPrice(total)}</span></div>
            {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Chegirma:</span><span className="tabular">−{formatPrice(discount)}</span></div>}
            <div className="flex justify-between text-sm mb-2"><span>Yetkazish:</span><span className="tabular">{formatPrice(shippingCost)}</span></div>
            <div className="flex justify-between font-bold text-lg border-t border-white/10 pt-2"><span>Jami:</span><span className="tabular">{formatPrice(finalTotal)}</span></div>
          </div>

          <p className="text-xs text-obsidian/50 text-center">Bu demo buyurtma — haqiqiy to‘lov amalga oshirilmaydi.</p>

          <button type="submit" disabled={isSubmitting} className="w-full glass-strong rounded-xl py-3 font-semibold disabled:opacity-50">
            {isSubmitting ? 'Yuborilmoqda...' : 'Buyurtmani tasdiqlash'}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
