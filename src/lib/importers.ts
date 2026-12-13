import ExcelJS from 'exceljs';
import { db, Product } from './db';
import { slugify } from './utils';

export interface ImportResult {
  imported: number;
  errors: { row: number; message: string }[];
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur = '';
  let row: string[] = [];
  let inQuote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuote) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQuote = false;
      else cur += c;
    } else {
      if (c === '"') inQuote = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') {
        if (cur || row.length) { row.push(cur); rows.push(row); row = []; cur = ''; }
        if (c === '\r' && text[i + 1] === '\n') i++;
      } else cur += c;
    }
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

export async function importProductsCSV(file: File, storeId: string): Promise<ImportResult> {
  const text = await file.text();
  const rows = parseCSV(text);
  if (rows.length < 2) return { imported: 0, errors: [{ row: 0, message: 'Fayl bo‘sh' }] };

  const headers = rows[0].map(h => h.trim().toLowerCase());
  const getIdx = (...names: string[]) => {
    for (const n of names) {
      const idx = headers.findIndex(h => h === n.toLowerCase() || h.includes(n.toLowerCase()));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const nameIdx = getIdx('name', 'nomi');
  const priceIdx = getIdx('price', 'narx');
  const skuIdx = getIdx('sku');
  const stockIdx = getIdx('stock', 'zaxira', 'inventory');
  const descIdx = getIdx('description', 'tavsif');
  const tagsIdx = getIdx('tags', 'teg');
  const imageIdx = getIdx('image', 'rasm');

  if (nameIdx === -1 || priceIdx === -1) {
    return { imported: 0, errors: [{ row: 1, message: 'name va price ustunlari kerak' }] };
  }

  const errors: { row: number; message: string }[] = [];
  let imported = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row[nameIdx] || !row[priceIdx]) {
      errors.push({ row: i + 1, message: 'Nom yoki narx bo‘sh' });
      continue;
    }
    const price = Number(String(row[priceIdx]).replace(/[^0-9.]/g, ''));
    if (isNaN(price)) {
      errors.push({ row: i + 1, message: 'Narx noto‘g‘ri' });
      continue;
    }

    const sku = (skuIdx !== -1 ? row[skuIdx] : '') || `IMP-${Date.now()}-${i}`;

    // Дубликат SKU
    const existing = await db.products.where('storeId').equals(storeId).and(p => p.sku === sku).first();
    if (existing) {
      errors.push({ row: i + 1, message: `SKU "${sku}" allaqachon mavjud` });
      continue;
    }

    const product: Product = {
      id: crypto.randomUUID(),
      storeId,
      name: { uz: row[nameIdx], ru: row[nameIdx], en: row[nameIdx] },
      slug: slugify(row[nameIdx]),
      description: { uz: descIdx !== -1 ? row[descIdx] : '', ru: '', en: '' },
      price,
      images: imageIdx !== -1 && row[imageIdx] ? [row[imageIdx]] : [],
      tags: tagsIdx !== -1 && row[tagsIdx] ? row[tagsIdx].split('|').map(s => s.trim()).filter(Boolean) : [],
      status: 'active',
      variants: [],
      inventory: stockIdx !== -1 ? Number(row[stockIdx]) || 0 : 0,
      minStock: 5,
      sku,
      createdAt: Date.now(),
    };
    try {
      await db.products.add(product);
      imported++;
    } catch (e: any) {
      errors.push({ row: i + 1, message: e.message });
    }
  }

  return { imported, errors };
}

export function downloadCSVTemplate() {
  const headers = 'name,price,sku,stock,description,tags,image\n';
  const example = 'Classic Tote,189000,TOTE-001,10,Premium cotton tote,premium|bag,\nUrban Sneakers,349000,SNK-002,5,White leather sneakers,shoes|new,\n';
  const blob = new Blob(['\uFEFF' + headers + example], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'minishop-products-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}
