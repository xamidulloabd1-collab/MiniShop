'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { db, Product, ProductVariant } from '@/lib/db';
import { slugify } from '@/lib/utils';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { toast } from 'sonner';

export default function NewProductPage() {
  const router = useRouter();
  const params = useParams();
  const storeId = params.storeId as string;

  const [form, setForm] = useState({
    nameUz: '', nameRu: '', nameEn: '',
    descUz: '', descRu: '', descEn: '',
    price: '', compareAtPrice: '', cost: '',
    inventory: '0', minStock: '5', sku: '',
    tags: '',
  });
  const [imageIds, setImageIds] = useState<string[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [newVariant, setNewVariant] = useState({ name: '', price: '', inventory: '' });

  const addVariant = () => {
    if (!newVariant.name.trim()) return;
    setVariants([...variants, {
      id: crypto.randomUUID(),
      name: newVariant.name,
      price: newVariant.price ? Number(newVariant.price) : undefined,
      inventory: Number(newVariant.inventory) || 0,
      sku: `VAR-${Date.now()}`,
    }]);
    setNewVariant({ name: '', price: '', inventory: '' });
  };

  const removeVariant = (id: string) => setVariants(variants.filter(v => v.id !== id));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameUz || !form.price) { toast.error('Nom va narx majburiy'); return; }
    const product: Product = {
      id: crypto.randomUUID(),
      storeId,
      name: { uz: form.nameUz, ru: form.nameRu || form.nameUz, en: form.nameEn || form.nameUz },
      slug: slugify(form.nameUz),
      description: { uz: form.descUz, ru: form.descRu, en: form.descEn },
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      cost: form.cost ? Number(form.cost) : undefined,
      images: imageIds.map(id => `media:${id}`),
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      status: 'active',
      variants,
      inventory: Number(form.inventory),
      minStock: Number(form.minStock),
      sku: form.sku || `SKU-${Date.now()}`,
      createdAt: Date.now(),
    };
    await db.products.add(product);
    toast.success('Mahsulot qo‘shildi!');
    router.push(`/studio/${storeId}/products`);
  };

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-20 right-10 opacity-20" />
      </div>
      <div className="relative z-10 max-w-3xl mx-auto pt-8">
        <Link href={`/studio/${storeId}/products`} className="text-sm text-obsidian/60 hover:underline">← Mahsulotlar</Link>
        <h1 className="font-serif text-3xl font-bold mt-2 mb-6">Yangi mahsulot</h1>

        <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="space-y-4">
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm">Rasmlar</h2>
            <ImageUploader
              storeId={storeId}
              multiple
              onUploaded={(id) => setImageIds(prev => [...prev, id])}
              onRemoved={(id) => setImageIds(prev => prev.filter(x => x !== id))}
            />
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm">Nomi</h2>
            <input value={form.nameUz} onChange={e => setForm({...form, nameUz: e.target.value})} placeholder="Nomi (UZ) *" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={form.nameRu} onChange={e => setForm({...form, nameRu: e.target.value})} placeholder="Название (RU)" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            <input value={form.nameEn} onChange={e => setForm({...form, nameEn: e.target.value})} placeholder="Name (EN)" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm">Tavsif</h2>
            <textarea value={form.descUz} onChange={e => setForm({...form, descUz: e.target.value})} placeholder="Tavsif (UZ)" rows={2} className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm">Narx va zaxira</h2>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="Narx *" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input type="number" value={form.compareAtPrice} onChange={e => setForm({...form, compareAtPrice: e.target.value})} placeholder="Eski narx" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input type="number" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} placeholder="Tannarx" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={form.inventory} onChange={e => setForm({...form, inventory: e.target.value})} placeholder="Zaxira" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input type="number" value={form.minStock} onChange={e => setForm({...form, minStock: e.target.value})} placeholder="Min. zaxira" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} placeholder="SKU" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            </div>
            <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Teglar (vergul bilan)" className="w-full glass rounded-lg px-3 py-2 bg-transparent text-sm" />
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm">Variantlar</h2>
            {variants.length > 0 && (
              <div className="space-y-2">
                {variants.map(v => (
                  <div key={v.id} className="glass rounded-lg p-2 flex items-center justify-between">
                    <div className="text-sm">
                      <span className="font-medium">{v.name}</span>
                      {v.price && <span className="text-obsidian/60 ml-2 tabular">{v.price} so‘m</span>}
                      <span className="text-obsidian/50 ml-2">({v.inventory} dona)</span>
                    </div>
                    <button type="button" onClick={() => removeVariant(v.id)}><X className="w-3 h-3 text-clay" /></button>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-4 gap-2">
              <input value={newVariant.name} onChange={e => setNewVariant({...newVariant, name: e.target.value})} placeholder="Nomi (masalan: Qizil, L)" className="glass rounded-lg px-3 py-2 bg-transparent text-sm col-span-2" />
              <input type="number" value={newVariant.price} onChange={e => setNewVariant({...newVariant, price: e.target.value})} placeholder="Narx" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
              <input type="number" value={newVariant.inventory} onChange={e => setNewVariant({...newVariant, inventory: e.target.value})} placeholder="Zaxira" className="glass rounded-lg px-3 py-2 bg-transparent text-sm" />
            </div>
            <button type="button" onClick={addVariant} className="glass rounded-lg px-3 py-1.5 text-xs flex items-center gap-1">
              <Plus className="w-3 h-3" /> Variant qo‘shish
            </button>
          </div>

          <button type="submit" className="w-full glass-strong rounded-xl py-3 font-semibold">Saqlash</button>
        </motion.form>
      </div>
    </main>
  );
}
