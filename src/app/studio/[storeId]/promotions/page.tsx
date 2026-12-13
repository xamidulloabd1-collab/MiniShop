'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { db, Promotion } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function PromotionsPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'percentage' as 'percentage' | 'fixed' | 'free-shipping', value: '', minOrder: '' });

  const load = () => db.promotions.where('storeId').equals(storeId).toArray().then(setPromos);

  useEffect(() => { if (storeId) load(); }, [storeId]);

  const create = async () => {
    if (!form.code || !form.name) { toast.error('Kod va nom majburiy'); return; }
    const promo: Promotion = {
      id: crypto.randomUUID(),
      storeId,
      code: form.code.toUpperCase(),
      name: form.name,
      type: form.type,
      value: Number(form.value) || 0,
      minOrder: form.minOrder ? Number(form.minOrder) : undefined,
      uses: 0,
      startDate: Date.now(),
      endDate: Date.now() + 30 * 24 * 3600 * 1000,
      active: true,
    };
    await db.promotions.add(promo);
    toast.success('Promo kod yaratildi');
    setForm({ code: '', name: '', type: 'percentage', value: '', minOrder: '' });
    setShowForm(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('O‘chirishni tasdiqlaysizmi?')) return;
    await db.promotions.delete(id);
    toast.success('O‘chirildi');
    load();
  };

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-20 right-10 opacity-20 liquid-bubble-clay" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto">
        <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
        <div className="flex items-center justify-between mt-1 mb-6">
          <h1 className="font-serif text-3xl font-bold">Promo kodlar</h1>
          <button onClick={() => setShowForm(!showForm)} className="glass-strong rounded-lg px-4 py-2 text-sm flex items-center gap-1">
            <Plus className="w-4 h-4" /> Yangi
          </button>
        </div>

        {showForm && (
          <div className="glass-card rounded-xl p-4 mb-4 space-y-2">
            <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="Kod (masalan: SUMMER10)" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nom" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value as any})} className="glass rounded-lg px-3 py-2 bg-transparent text-sm">
                <option value="percentage">Foiz (%)</option>
                <option value="fixed">Summa</option>
                <option value="free-shipping">Bepul yetkazish</option>
              </select>
              <input type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} placeholder="Qiymat" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input type="number" value={form.minOrder} onChange={e => setForm({...form, minOrder: e.target.value})} placeholder="Min. buyurtma" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            </div>
            <button onClick={create} className="w-full glass-strong rounded-lg py-2 font-semibold">Yaratish</button>
          </div>
        )}

        {promos.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-obsidian/60">Promo kodlar yo‘q</p>
          </div>
        ) : (
          <div className="space-y-2">
            {promos.map(p => (
              <div key={p.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg">{p.code}</span>
                    <span className="text-xs glass rounded-full px-2 py-0.5">{p.type === 'percentage' ? `${p.value}%` : p.type === 'fixed' ? formatPrice(p.value) : 'Bepul yetkazish'}</span>
                  </div>
                  <p className="text-sm text-obsidian/60 mt-1">{p.name} • {p.uses} marta ishlatilgan</p>
                </div>
                <button onClick={() => remove(p.id)}><Trash2 className="w-4 h-4 text-clay" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
