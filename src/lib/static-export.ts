import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { db } from './db';
import { getTemplate } from './templates';

export async function exportStaticStorefront(storeId: string) {
  const store = await db.stores.get(storeId);
  if (!store) throw new Error('Store not found');
  const products = await db.products.where('storeId').equals(storeId).and(p => p.status === 'active').toArray();
  const t = getTemplate(store.template);

  const zip = new JSZip();

  // store.json
  zip.file('data.json', JSON.stringify({ store, products }, null, 2));

  // index.html
  zip.file('index.html', `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${store.name}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>${store.name}</h1>
    <p>${store.description || ''}</p>
    <a href="cart.html" class="cart-link">🛒 Savat (<span id="cart-count">0</span>)</a>
  </header>
  <main id="products"></main>
  <script src="app.js"></script>
</body>
</html>`);

  // cart.html
  zip.file('cart.html', `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <title>Savat — ${store.name}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><a href="index.html">← Do'kon</a><h1>Savat</h1></header>
  <main id="cart"></main>
  <p class="demo-note">Demo savat — real to'lov yo'q</p>
  <script src="app.js"></script>
</body>
</html>`);

  // style.css
  zip.file('style.css', `body { font-family: -apple-system, sans-serif; background: ${t.bg}; color: ${t.text}; margin: 0; padding: 0; }
header { padding: 2rem; background: ${t.secondary}40; display: flex; justify-content: space-between; align-items: center; }
header h1 { margin: 0; font-size: 2rem; color: ${t.primary}; font-family: ${t.fontHeading === 'serif' ? 'Georgia, serif' : 'sans-serif'}; }
.cart-link { color: ${t.text}; text-decoration: none; }
main { max-width: 1200px; margin: 0 auto; padding: 2rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
.card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.card img { width: 100%; aspect-ratio: 1; object-fit: cover; }
.card-body { padding: 1rem; }
.card h3 { margin: 0 0 0.5rem; font-size: 1rem; }
.card .price { font-weight: bold; color: ${t.primary}; }
.card button { width: 100%; margin-top: 0.75rem; padding: 0.5rem; background: ${t.primary}; color: ${t.bg}; border: none; border-radius: 8px; cursor: pointer; }
.cart-item { display: flex; gap: 1rem; padding: 1rem; background: white; border-radius: 8px; margin-bottom: 1rem; grid-column: 1 / -1; }
.demo-note { text-align: center; padding: 1rem; opacity: 0.6; font-size: 0.875rem; }
@media (max-width: 640px) { header { flex-direction: column; gap: 1rem; } }
`);

  // app.js
  zip.file('app.js', `(async function() {
  const data = await fetch('data.json').then(r => r.json());
  const { store, products } = data;
  const CART_KEY = 'store_${storeId}_cart';

  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; } }
  function setCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCount(); }
  function updateCount() {
    const c = getCart().reduce((s, i) => s + i.quantity, 0);
    const el = document.getElementById('cart-count');
    if (el) el.textContent = c;
  }

  const productsEl = document.getElementById('products');
  const cartEl = document.getElementById('cart');

  if (productsEl) {
    products.forEach(p => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = \`
        <img src="\${p.images[0] || ''}" alt="\${p.name.uz}" onerror="this.style.background='#ddd'">
        <div class="card-body">
          <h3>\${p.name.uz}</h3>
          <p class="price">\${new Intl.NumberFormat('uz-UZ').format(p.price)} so'm</p>
          <button data-id="\${p.id}">Savatga qo'shish</button>
        </div>\`;
      productsEl.appendChild(div);
    });
    productsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-id]');
      if (!btn) return;
      const id = btn.dataset.id;
      const p = products.find(x => x.id === id);
      const cart = getCart();
      const existing = cart.find(i => i.productId === id);
      if (existing) existing.quantity++;
      else cart.push({ productId: id, name: p.name.uz, price: p.price, image: p.images[0] || '', quantity: 1 });
      setCart(cart);
    });
  }

  if (cartEl) {
    const cart = getCart();
    if (cart.length === 0) cartEl.innerHTML = '<p>Savatcha bo\\'sh</p>';
    else {
      let total = 0;
      cart.forEach(item => {
        total += item.price * item.quantity;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = \`<img src="\${item.image}" style="width:80px;height:80px;object-fit:cover;border-radius:8px"><div><h3>\${item.name}</h3><p>\${new Intl.NumberFormat('uz-UZ').format(item.price)} so'm × \${item.quantity}</p></div>\`;
        cartEl.appendChild(div);
      });
      const totalDiv = document.createElement('div');
      totalDiv.className = 'cart-item';
      totalDiv.style.gridColumn = '1/-1';
      totalDiv.innerHTML = \`<strong style="font-size:1.25rem">Jami: \${new Intl.NumberFormat('uz-UZ').format(total)} so'm</strong>\`;
      cartEl.appendChild(totalDiv);
    }
  }

  updateCount();
})();
`);

  // README
  zip.file('README.txt', `MiniShop Static Storefront — ${store.name}

Bu statik sayt — MiniShop'dan eksport qilingan.
Uni ochish uchun:
1. ZIP faylni oching
2. index.html ni brauzerda oching

Yoki hosting: Netlify, Vercel, GitHub Pages'ga yuklang.

DIQQAT: Bu demo savat — haqiqiy buyurtma qabul qilinmaydi.
Haqiqiy savdo uchun backend va hosting kerak.
`);

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${store.slug}-storefront.zip`);
}
