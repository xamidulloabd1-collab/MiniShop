import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { db, Product, Order, Store } from './db';

// ============ PDF ============
export async function exportProductsPDF(storeId: string) {
  const store = await db.stores.get(storeId);
  const products = await db.products.where('storeId').equals(storeId).toArray();

  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text(store?.name || 'Store', 14, 20);
  doc.setFontSize(10);
  doc.text('Mahsulotlar ro‘yxati', 14, 27);
  doc.text(new Date().toLocaleString('uz-UZ'), 14, 32);

  autoTable(doc, {
    startY: 40,
    head: [['Nomi', 'SKU', 'Narx', 'Zaxira', 'Holat']],
    body: products.map(p => [p.name.uz, p.sku, `${p.price} so‘m`, String(p.inventory), p.status]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [184, 201, 163] },
  });

  doc.save(`${store?.slug || 'store'}-products.pdf`);
}

export async function exportOrdersPDF(storeId: string) {
  const store = await db.stores.get(storeId);
  const orders = await db.orders.where('storeId').equals(storeId).reverse().sortBy('createdAt');

  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text(store?.name || 'Store', 14, 20);
  doc.setFontSize(10);
  doc.text('Buyurtmalar hisoboti', 14, 27);

  autoTable(doc, {
    startY: 35,
    head: [['#', 'Mijoz', 'Sana', 'Jami', 'Holat']],
    body: orders.map(o => [o.orderNumber, o.customerName, new Date(o.createdAt).toLocaleDateString('uz-UZ'), `${o.total} so‘m`, o.status]),
    headStyles: { fillColor: [184, 201, 163] },
  });

  doc.save(`${store?.slug || 'store'}-orders.pdf`);
}

// ============ XLSX ============
export async function exportProductsXLSX(storeId: string) {
  const store = await db.stores.get(storeId);
  const products = await db.products.where('storeId').equals(storeId).toArray();

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Products');
  ws.columns = [
    { header: 'ID', key: 'id', width: 30 },
    { header: 'Name UZ', key: 'nameUz', width: 25 },
    { header: 'Name RU', key: 'nameRu', width: 25 },
    { header: 'Name EN', key: 'nameEn', width: 25 },
    { header: 'SKU', key: 'sku', width: 15 },
    { header: 'Price', key: 'price', width: 12 },
    { header: 'Stock', key: 'inventory', width: 10 },
    { header: 'Status', key: 'status', width: 12 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB8C9A3' } };
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  products.forEach(p => {
    ws.addRow({
      id: p.id, nameUz: p.name.uz, nameRu: p.name.ru, nameEn: p.name.en,
      sku: p.sku, price: p.price, inventory: p.inventory, status: p.status,
    });
  });

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `${store?.slug || 'store'}-products.xlsx`);
}

export async function exportOrdersXLSX(storeId: string) {
  const store = await db.stores.get(storeId);
  const orders = await db.orders.where('storeId').equals(storeId).toArray();

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Orders');
  ws.columns = [
    { header: 'Order #', key: 'num', width: 15 },
    { header: 'Customer', key: 'cust', width: 20 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Status', key: 'status', width: 12 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB8C9A3' } };
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  orders.forEach(o => {
    ws.addRow({
      num: o.orderNumber, cust: o.customerName, phone: o.customerPhone,
      date: new Date(o.createdAt).toLocaleDateString('uz-UZ'),
      total: o.total, status: o.status,
    });
  });

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `${store?.slug || 'store'}-orders.xlsx`);
}

// ============ CSV ============
function escapeCSV(v: any): string {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function exportProductsCSV(storeId: string) {
  const store = await db.stores.get(storeId);
  const products = await db.products.where('storeId').equals(storeId).toArray();
  const headers = ['ID', 'Name UZ', 'Name RU', 'Name EN', 'SKU', 'Price', 'Stock', 'Status'];
  const rows = products.map(p => [p.id, p.name.uz, p.name.ru, p.name.en, p.sku, p.price, p.inventory, p.status]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  saveAs(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }), `${store?.slug || 'store'}-products.csv`);
}

export async function exportOrdersCSV(storeId: string) {
  const store = await db.stores.get(storeId);
  const orders = await db.orders.where('storeId').equals(storeId).toArray();
  const headers = ['Order', 'Customer', 'Phone', 'Date', 'Total', 'Status'];
  const rows = orders.map(o => [o.orderNumber, o.customerName, o.customerPhone, new Date(o.createdAt).toISOString(), o.total, o.status]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  saveAs(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }), `${store?.slug || 'store'}-orders.csv`);
}

// ============ BACKUP (JSON) ============
export async function exportBackupJSON(storeId: string) {
  const store = await db.stores.get(storeId);
  const products = await db.products.where('storeId').equals(storeId).toArray();
  const orders = await db.orders.where('storeId').equals(storeId).toArray();
  const sections = await db.sections.where('storeId').equals(storeId).toArray();
  const promotions = await db.promotions.where('storeId').equals(storeId).toArray();
  const categories = await db.categories.where('storeId').equals(storeId).toArray();
  const customers = await db.customers.where('storeId').equals(storeId).toArray();

  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    store, products, orders, sections, promotions, categories, customers,
  };

  saveAs(
    new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
    `${store?.slug || 'store'}-backup-${Date.now()}.json`
  );
}

// ============ BACKUP (ZIP with images) ============
export async function exportBackupZIP(storeId: string) {
  const store = await db.stores.get(storeId);
  const products = await db.products.where('storeId').equals(storeId).toArray();
  const orders = await db.orders.where('storeId').equals(storeId).toArray();
  const sections = await db.sections.where('storeId').equals(storeId).toArray();
  const media = await db.media.where('storeId').equals(storeId).toArray();

  const zip = new JSZip();

  zip.file('store.json', JSON.stringify({ store, products, orders, sections }, null, 2));

  const imgFolder = zip.folder('images');
  for (const m of media) {
    imgFolder?.file(`${m.id}.${m.mimeType.split('/')[1]}`, m.blob);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${store?.slug || 'store'}-backup-${Date.now()}.zip`);
}

// ============ RESTORE ============
export async function importBackupJSON(file: File): Promise<Store> {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!data.store || !data.version) throw new Error('Invalid backup file');

  const newStoreId = crypto.randomUUID();
  const store = { ...data.store, id: newStoreId, createdAt: Date.now(), updatedAt: Date.now() };

  await db.transaction('rw', [db.stores, db.products, db.orders, db.sections, db.promotions, db.categories, db.customers], async () => {
    await db.stores.add(store);
    for (const p of data.products || []) await db.products.add({ ...p, id: crypto.randomUUID(), storeId: newStoreId });
    for (const s of data.sections || []) await db.sections.add({ ...s, id: crypto.randomUUID(), storeId: newStoreId });
    for (const pr of data.promotions || []) await db.promotions.add({ ...pr, id: crypto.randomUUID(), storeId: newStoreId });
    for (const c of data.categories || []) await db.categories.add({ ...c, id: crypto.randomUUID(), storeId: newStoreId });
    for (const cu of data.customers || []) await db.customers.add({ ...cu, id: crypto.randomUUID(), storeId: newStoreId });
    for (const o of data.orders || []) await db.orders.add({ ...o, id: crypto.randomUUID(), storeId: newStoreId });
  });

  return store;
}
