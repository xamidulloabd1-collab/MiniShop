'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { db, Store } from '@/lib/db';
import { templates, getTemplate } from '@/lib/templates';
import { exportProductsPDF, exportOrdersPDF, exportProductsXLSX, exportOrdersXLSX, exportProductsCSV, exportOrdersCSV, exportBackupJSON, exportBackupZIP, importBackupJSON } from '@/lib/exporters';
import { importProductsCSV, downloadCSVTemplate } from '@/lib/importers';
import { exportStaticStorefront } from '@/lib/static-export';
import { FileText, Table, Download, Upload, Package, ShoppingCart, Palette, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [store, setStore] = useState<Store | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    db.stores.get(storeId).then(s => setStore(s || null));
  }, [storeId]);

  const changeTemplate = async (templateId: string) => {
    if (!store) return;
    const t = getTemplate(templateId);
    const updated = {
      ...store,
      template: templateId,
      theme: { primary: t.primary, secondary: t.secondary, accent: t.accent },
    };
    await db.stores.update(storeId, { template: templateId, theme: updated.theme });
    setStore(updated);
    toast.success(`Shablon: ${t.name}`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const newStore = await importBackupJSON(file);
      toast.success('Backup tiklandi!');
      window.location.href = `/studio/${newStore.id}`;
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (!store) return <div className="p-8">Yuklanmoqda...</div>;

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-20 right-10 opacity-20" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto">
        <Link href={`/studio/${storeId}`} className="text-sm text-obsidian/60 hover:underline">← Orqaga</Link>
        <h1 className="font-serif text-3xl font-bold mt-1 mb-6">Sozlamalar</h1>

        {/* Templates */}
        <section className="glass-card rounded-2xl p-6 mb-4">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Palette className="w-5 h-5" /> Shablonlar (12 ta)</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => changeTemplate(t.id)}
                className={`rounded-xl p-3 text-left border-2 transition-all ${store.template === t.id ? 'border-clay' : 'border-transparent'} glass`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded" style={{ background: t.primary }} />
                  <div className="w-6 h-6 rounded" style={{ background: t.secondary }} />
                  <div className="w-6 h-6 rounded" style={{ background: t.accent }} />
                  {store.template === t.id && <Check className="w-4 h-4 text-clay ml-auto" />}
                </div>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-obsidian/50">{t.description}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Export */}
        <section className="glass-card rounded-2xl p-6 mb-4">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Download className="w-5 h-5" /> Eksport</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2"><Package className="w-4 h-4" /> Mahsulotlar</h3>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => exportProductsPDF(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</button>
                <button onClick={() => exportProductsXLSX(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><Table className="w-3 h-3" /> XLSX</button>
                <button onClick={() => exportProductsCSV(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><Download className="w-3 h-3" /> CSV</button>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2"><ShoppingCart className="w-4 h-4" /> Buyurtmalar</h3>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => exportOrdersPDF(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</button>
                <button onClick={() => exportOrdersXLSX(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><Table className="w-3 h-3" /> XLSX</button>
                <button onClick={() => exportOrdersCSV(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm flex items-center gap-1"><Download className="w-3 h-3" /> CSV</button>
              </div>
            </div>
          </div>
        </section>

        {/* Backup */}
        <section className="glass-card rounded-2xl p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Download className="w-5 h-5" /> Backup / Restore</h2>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => exportBackupJSON(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm">📄 JSON backup</button>
            <button onClick={() => exportBackupZIP(storeId)} className="glass rounded-lg px-3 py-1.5 text-sm">📦 ZIP (rasmlar bilan)</button>
            <button onClick={() => fileRef.current?.click()} className="glass-strong rounded-lg px-3 py-1.5 text-sm flex items-center gap-1">
              <Upload className="w-3 h-3" /> JSON dan tiklash
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          </div>
          <p className="text-xs text-obsidian/50 mt-3">Diqqat: backup fayllar maxfiy ma'lumotlarni o'z ichiga olishi mumkin.</p>
        </section>
      </div>
    </main>
  );
}
