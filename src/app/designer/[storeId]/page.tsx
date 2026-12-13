'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, Reorder } from 'framer-motion';
import { Monitor, Smartphone, Tablet, Save, ArrowLeft, Eye, EyeOff, GripVertical, Trash2, Plus } from 'lucide-react';
import { db, Store, StorefrontSection, Product } from '@/lib/db';
import { toast } from 'sonner';

const sectionTypes = [
  { type: 'hero', label: 'Hero Banner', icon: '🎯' },
  { type: 'featured', label: 'Featured Products', icon: '⭐' },
  { type: 'grid', label: 'Product Grid', icon: '🔲' },
  { type: 'categories', label: 'Categories', icon: '📂' },
  { type: 'text-image', label: 'Text + Image', icon: '🖼️' },
  { type: 'banner', label: 'Promo Banner', icon: '📢' },
  { type: 'benefits', label: 'Benefits', icon: '✨' },
];

export default function DesignerPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [store, setStore] = useState<Store | null>(null);
  const [sections, setSections] = useState<StorefrontSection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selected, setSelected] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);

  useEffect(() => {
    if (!storeId) return;
    db.stores.get(storeId).then(s => setStore(s || null));
    db.sections.where('storeId').equals(storeId).sortBy('order').then(setSections);
    db.products.where('storeId').equals(storeId).toArray().then(setProducts);
  }, [storeId]);

  const addSection = async (type: string) => {
    const newSection: StorefrontSection = {
      id: crypto.randomUUID(),
      storeId,
      type,
      order: sections.length,
      visible: true,
      settings: { title: `${type} section`, subtitle: '' },
    };
    await db.sections.add(newSection);
    setSections([...sections, newSection]);
    setShowAddMenu(false);
    toast.success('Section qo‘shildi');
  };

  const removeSection = async (id: string) => {
    await db.sections.delete(id);
    setSections(sections.filter(s => s.id !== id));
    toast.success('O‘chirildi');
  };

  const toggleVisibility = async (section: StorefrontSection) => {
    await db.sections.update(section.id, { visible: !section.visible });
    setSections(sections.map(s => s.id === section.id ? { ...s, visible: !s.visible } : s));
  };

  const updateSection = async (id: string, settings: any) => {
    await db.sections.update(id, { settings });
    setSections(sections.map(s => s.id === id ? { ...s, settings } : s));
  };

  const reorder = async (newOrder: StorefrontSection[]) => {
    setSections(newOrder);
    for (let i = 0; i < newOrder.length; i++) {
      await db.sections.update(newOrder[i].id, { order: i });
    }
  };

  const save = () => toast.success('Dizayn saqlandi');

  const deviceWidth = { desktop: '100%', tablet: '768px', mobile: '375px' }[device];

  return (
    <div className="h-screen flex flex-col bg-ivory dark:bg-obsidian">
      {/* Toolbar */}
      <div className="glass border-b border-white/10 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/studio/${storeId}`} className="glass rounded-lg p-2"><ArrowLeft className="w-4 h-4" /></Link>
          <h1 className="font-serif font-bold">{store?.name || 'Designer'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex glass rounded-lg p-1">
            <button onClick={() => setDevice('desktop')} className={`p-1.5 rounded ${device === 'desktop' ? 'bg-white/30' : ''}`}><Monitor className="w-4 h-4" /></button>
            <button onClick={() => setDevice('tablet')} className={`p-1.5 rounded ${device === 'tablet' ? 'bg-white/30' : ''}`}><Tablet className="w-4 h-4" /></button>
            <button onClick={() => setDevice('mobile')} className={`p-1.5 rounded ${device === 'mobile' ? 'bg-white/30' : ''}`}><Smartphone className="w-4 h-4" /></button>
          </div>
          <button onClick={save} className="glass-strong rounded-lg px-3 py-1.5 text-sm flex items-center gap-1">
            <Save className="w-4 h-4" /> Saqlash
          </button>
          <Link href={`/shop/${storeId}`} target="_blank" className="glass rounded-lg px-3 py-1.5 text-sm">Ko‘rish →</Link>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Sections list */}
        <div className="w-64 glass border-r border-white/10 overflow-y-auto p-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm">Sections</h2>
            <button onClick={() => setShowAddMenu(!showAddMenu)} className="glass rounded p-1"><Plus className="w-4 h-4" /></button>
          </div>
          {showAddMenu && (
            <div className="glass-card rounded-lg p-2 mb-3">
              {sectionTypes.map(st => (
                <button
                  key={st.type}
                  onClick={() => addSection(st.type)}
                  className="w-full text-left text-sm px-2 py-1.5 rounded hover:bg-white/20 flex items-center gap-2"
                >
                  <span>{st.icon}</span> {st.label}
                </button>
              ))}
            </div>
          )}
          <Reorder.Group values={sections} onReorder={reorder} className="space-y-1">
            {sections.map(section => (
              <Reorder.Item key={section.id} value={section}>
                <div
                  onClick={() => setSelected(section.id)}
                  className={`glass rounded-lg p-2 flex items-center gap-2 cursor-pointer ${selected === section.id ? 'ring-2 ring-clay' : ''}`}
                >
                  <GripVertical className="w-3 h-3 text-obsidian/40 cursor-grab" />
                  <span className="flex-1 text-xs capitalize truncate">{section.type}</span>
                  <button onClick={(e) => { e.stopPropagation(); toggleVisibility(section); }}>
                    {section.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-obsidian/40" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }}>
                    <Trash2 className="w-3 h-3 text-clay" />
                  </button>
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
          {sections.length === 0 && (
            <p className="text-xs text-obsidian/50 text-center py-4">Section qo‘shish uchun + tugmasini bosing</p>
          )}
        </div>

        {/* Center: Live preview */}
        <div className="flex-1 overflow-auto p-6 flex justify-center bg-gradient-to-br from-sand/10 to-olive/10">
          <div className="bg-white dark:bg-obsidian rounded-xl shadow-2xl overflow-hidden transition-all" style={{ width: deviceWidth, maxWidth: '100%' }}>
            <div className="p-4 border-b">
              <h2 className="font-serif text-xl font-bold">{store?.name}</h2>
            </div>
            <div className="p-6 space-y-4">
              {sections.filter(s => s.visible).map(section => (
                <div key={section.id} className="border-2 border-dashed border-olive/30 rounded-xl p-6 text-center">
                  {section.type === 'hero' && (
                    <>
                      <h3 className="font-serif text-3xl font-bold">{section.settings.title || 'Hero Title'}</h3>
                      <p className="text-sm mt-2 text-obsidian/60">{section.settings.subtitle || 'Hero subtitle'}</p>
                    </>
                  )}
                  {section.type === 'featured' && (
                    <>
                      <h3 className="font-serif text-2xl font-bold mb-4">Featured Products</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {products.slice(0, 4).map(p => (
                          <div key={p.id} className="glass rounded-lg p-2">
                            <div className="aspect-square bg-sand/30 rounded mb-1" />
                            <p className="text-xs">{p.name.uz}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {section.type === 'grid' && (
                    <>
                      <h3 className="font-serif text-2xl font-bold mb-4">Products</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {products.slice(0, 6).map(p => (
                          <div key={p.id} className="glass rounded-lg p-2">
                            <div className="aspect-square bg-sand/30 rounded mb-1" />
                            <p className="text-xs truncate">{p.name.uz}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {section.type === 'categories' && (
                    <>
                      <h3 className="font-serif text-2xl font-bold mb-4">Categories</h3>
                      <div className="flex gap-2 justify-center">
                        {['Fashion', 'Electronics', 'Cosmetics'].map(c => (
                          <div key={c} className="glass rounded-full px-4 py-1.5 text-sm">{c}</div>
                        ))}
                      </div>
                    </>
                  )}
                  {section.type === 'text-image' && (
                    <div className="grid grid-cols-2 gap-4 items-center">
                      <div className="aspect-square bg-sand/30 rounded-xl" />
                      <div className="text-left">
                        <h3 className="font-serif text-2xl font-bold">{section.settings.title || 'About'}</h3>
                        <p className="text-sm mt-2 text-obsidian/60">Your story</p>
                      </div>
                    </div>
                  )}
                  {section.type === 'banner' && (
                    <div className="bg-clay/20 rounded-xl py-6 px-4">
                      <h3 className="font-serif text-2xl font-bold">{section.settings.title || 'Special Offer'}</h3>
                      <p className="text-sm mt-1">{section.settings.subtitle}</p>
                    </div>
                  )}
                  {section.type === 'benefits' && (
                    <div className="grid grid-cols-3 gap-2">
                      {['🚚', '🛡️', '💬'].map((icon, i) => (
                        <div key={i} className="glass rounded-lg p-3">
                          <div className="text-2xl">{icon}</div>
                          <p className="text-xs mt-1">Benefit {i + 1}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {sections.length === 0 && (
                <div className="text-center py-20 text-obsidian/40">
                  <p className="text-sm">Bu yerda sizning vitrinangiz ko‘rinadi</p>
                  <p className="text-xs mt-2">Chap tomondan section qo‘shing</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Settings */}
        <div className="w-64 glass border-l border-white/10 overflow-y-auto p-3">
          <h2 className="font-semibold text-sm mb-3">Sozlamalar</h2>
          {selected ? (
            (() => {
              const section = sections.find(s => s.id === selected);
              if (!section) return null;
              return (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-obsidian/60 block mb-1">Title</label>
                    <input
                      value={section.settings.title || ''}
                      onChange={e => updateSection(section.id, { ...section.settings, title: e.target.value })}
                      className="glass rounded-lg px-3 py-1.5 bg-transparent text-sm w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-obsidian/60 block mb-1">Subtitle</label>
                    <textarea
                      value={section.settings.subtitle || ''}
                      onChange={e => updateSection(section.id, { ...section.settings, subtitle: e.target.value })}
                      rows={2}
                      className="glass rounded-lg px-3 py-1.5 bg-transparent text-sm w-full"
                    />
                  </div>
                </div>
              );
            })()
          ) : (
            <p className="text-xs text-obsidian/50">Sectionni tanlang</p>
          )}
        </div>
      </div>
    </div>
  );
}
