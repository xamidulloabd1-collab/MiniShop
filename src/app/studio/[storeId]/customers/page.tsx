'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { db, Customer, Order } from '@/lib/db';
import { formatPrice, formatDate } from '@/lib/utils';
import { Plus, Trash2, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomersPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' });

  const load = async () => {
    setCustomers(await db.customers.where('storeId').equals(storeId).toArray());
    setOrders(await db.orders.where('storeId').equals(storeId).toArray());
  };

  useEffect(() => { if (storeId) load(); }, [storeId]);

  const create = async () => {
    if (!form.name || !form.phone) { toast.error('Nom va telefon majburiy'); return; }
    await db.customers.add({
      id: crypto.randomUUID(),
      storeId, name: form.name, phone: form.phone,
      email: form.email, notes: form.notes, tags: [],
      createdAt: Date.now(),
    });
    toast.success('Mijoz qo‘shildi');
    setForm({ name: '', phone: '', email: '', notes: '' });
    setShowForm(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('O‘chirishni tasdiqlaysizmi?')) return;
    await db.customers.delete(id);
    load();
  };

  const getCustomerStats = (customer: Customer) => {
    const cOrders = orders.filter(o => o.customerPhone === customer.phone);
    const total = cOrders.filter(o => ['completed', 'delivered'].includes(o.status)).reduce((s, o) => s + o.total, 0);
    return { count: cOrders.length, total };
  };

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-20 right-10 opacity-20" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto">
        <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
        <div className="flex items-center justify-between mt-1 mb-6">
          <h1 className="font-serif text-3xl font-bold">Mijozlar</h1>
          <button onClick={() => setShowForm(!showForm)} className="glass-strong rounded-lg px-4 py-2 text-sm flex items-center gap-1">
            <Plus className="w-4 h-4" /> Yangi
          </button>
        </div>

        {showForm && (
          <div className="glass-card rounded-xl p-4 mb-4 space-y-2">
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ism *" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Telefon *" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Izoh" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" rows={2} />
            <button onClick={create} className="w-full glass-strong rounded-lg py-2 font-semibold">Qo‘shish</button>
          </div>
        )}

        {customers.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-obsidian/60">Mijozlar yo‘q</p>
          </div>
        ) : (
          <div className="space-y-2">
            {customers.map(c => {
              const stats = getCustomerStats(c);
              return (
                <div key={c.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <div className="flex items-center gap-3 text-xs text-obsidian/60 mt-1">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{c.phone}</span>
                      {c.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</span>}
                    </div>
                    <p className="text-xs text-obsidian/50 mt-1">{stats.count} buyurtma • {formatPrice(stats.total)}</p>
                  </div>
                  <button onClick={() => remove(c.id)}><Trash2 className="w-4 h-4 text-clay" /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
