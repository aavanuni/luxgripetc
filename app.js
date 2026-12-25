const STORAGE_CATALOG = 'light_calc_catalog_v1';
const STORAGE_META = 'light_calc_meta_v1';
const STORAGE_CART = 'light_calc_cart_v1';

let catalog = [];
let cart = new Map();
let catalogView = null;

const excelInput = document.getElementById('excelInput');
const priceStatus = document.getElementById('priceStatus');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const searchResults = document.getElementById('searchResults');
const shiftsInput = document.getElementById('shiftsInput');
const discountInput = document.getElementById('discountInput');
const clearCartBtn = document.getElementById('clearCartBtn');
const cartEmpty = document.getElementById('cartEmpty');
const cartList = document.getElementById('cartList');
const subtotalValue = document.getElementById('subtotalValue');
const totalValue = document.getElementById('totalValue');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const exportExcelBtn = document.getElementById('exportExcelBtn');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
}

function normalizeText(str) {
  return String(str || '').toLowerCase().replace(/ё/g, 'е').replace(/[-_/\\.,()]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function parsePrice(val) {
  if (typeof val === 'number') return val;
  if (!val) return NaN;
  return parseFloat(String(val).replace(/\s+/g, '').replace(',', '.').replace(/[^\d.]/g, ''));
}

function parseWorkbook(workbook) {
  const items = [];
  let idCounter = 1;

  workbook.SheetNames.forEach((sheetName) => {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: '', raw: true });
    let currentCategory = sheetName;

    rows.forEach((row) => {
      for (let col = 0; col < row.length; col++) {
        const rawName = row[col];
        if (rawName === '' || rawName === null || rawName === undefined || typeof rawName === 'number') continue;

        const nameStr = String(rawName).replace(/\s+/g, ' ').trim();
        if (nameStr.length < 2 || /^(наименование|цена|прайс)/i.test(nameStr)) continue;

        let foundPrice = NaN;
        let offset = 1;

        for (let k = 1; k <= 3; k++) {
          if (col + k >= row.length) break;
          const cellVal = row[col + k];
          if (cellVal === '' || cellVal === null) continue;
          const p = parsePrice(cellVal);
          if (!isNaN(p) && p > 0) {
            foundPrice = p;
            offset = k;
          }
          break;
        }

        if (!isNaN(foundPrice)) {
          items.push({
            id: `item_${idCounter++}`,
            name: nameStr,
            category: currentCategory,
            price: foundPrice,
            searchIndex: normalizeText(`${nameStr} ${currentCategory}`)
          });
          col += offset;
        } else if (row.filter((c) => String(c).trim() !== '').length === 1) {
          currentCategory = nameStr;
        }
      }
    });
  });
  return items;
}

function addItemToCart(itemId) {
  const item = catalog.find((it) => it.id === itemId);
  if (!item) return;
  const existing = cart.get(item.id);
  existing ? (existing.qty += 1) : cart.set(item.id, { item, qty: 1 });
  saveCart();
  renderCart();
}

excelInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const parsed = parseWorkbook(workbook);

  if (parsed.length === 0) {
    alert('Не удалось найти позиции с ценами. Проверьте формат файла.');
    return;
  }

  catalog = parsed;
  const meta = { count: catalog.length, updatedAt: new Date().toLocaleDateString('ru-RU') };
  localStorage.setItem(STORAGE_CATALOG, JSON.stringify(catalog));
  localStorage.setItem(STORAGE_META, JSON.stringify(meta));

  const priceByName = new Map(catalog.map((it) => [normalizeText(it.name), it]));
  cart.forEach((entry) => {
    const fresh = priceByName.get(normalizeText(entry.item.name));
    if (fresh) entry.item = fresh;
  });

  updateStatusUI(meta);
  if (catalogView) catalogView.refresh();
  saveCart();
  renderCart();
  excelInput.value = '';
});

function updateStatusUI(meta) {
  priceStatus.textContent = meta ? `В базе: ${meta.count} поз. (обновлён ${meta.updatedAt})` : 'Прайс не загружен';
}

function performSearch(query) {
  const norm = normalizeText(query);
  if (!norm) {
    searchResults.hidden = true;
    return;
  }
  const tokens = norm.split(' ');
  const matches = [];
  for (let i = 0; i < catalog.length; i++) {
    if (tokens.every((t) => catalog[i].searchIndex.includes(t))) {
      matches.push(catalog[i]);
      if (matches.length >= 30) break;
    }
  }
  searchResults.innerHTML = matches.length === 0
    ? `<div class="result-item"><span class="result-cat">Ничего не найдено</span></div>`
    : matches.map((item) => {
        const inCart = cart.get(item.id);
        const badge = inCart ? `<span class="result-badge">В списке: ${inCart.qty} шт.</span>` : '';
        return `<div class="result-item" data-id="${item.id}"><div><div class="result-name">${item.name}</div><div class="result-cat">${item.category}</div></div><div class="result-right"><div class="result-price">${item.price.toLocaleString('ru-RU')} ₽</div>${badge}</div></div>`;
      }).join('');
  searchResults.hidden = false;
}

searchInput.addEventListener('input', (e) => {
  clearSearch.hidden = !e.target.value;
  performSearch(e.target.value);
});

clearSearch.addEventListener('click', () => {
  searchInput.value = '';
  clearSearch.hidden = true;
  searchResults.hidden = true;
  searchInput.focus();
});

searchResults.addEventListener('click', (e) => {
  const row = e.target.closest('.result-item');
  if (!row || !row.dataset.id) return;
  addItemToCart(row.dataset.id);
  performSearch(searchInput.value);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-section')) searchResults.hidden = true;
});

function renderCart() {
  const items = Array.from(cart.values());
  const isEmpty = items.length === 0;
  cartEmpty.hidden = !isEmpty;
  exportPdfBtn.disabled = isEmpty;
  exportExcelBtn.disabled = isEmpty;

  cartList.innerHTML = items.map(({ item, qty }) => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-info"><div class="cart-title">${item.name}</div><div class="cart-meta">${item.price.toLocaleString('ru-RU')} ₽ / смена</div></div>
      <div class="qty-controls">
        <button class="qty-btn" data-action="dec">−</button>
        <input type="number" class="qty-input" min="1" value="${qty}">
        <button class="qty-btn" data-action="inc">+</button>
        <button class="remove-item-btn" data-action="remove" title="Удалить позицию">×</button>
      </div>
    </div>
  `).join('');
  recalculateTotals();
}

cartList.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.closest('.cart-item').dataset.id;
  const entry = cart.get(id);
  if (!entry) return;
  if (btn.dataset.action === 'inc') entry.qty += 1;
  if (btn.dataset.action === 'dec' && --entry.qty <= 0) cart.delete(id);
  if (btn.dataset.action === 'remove') cart.delete(id);
  saveCart();
  renderCart();
});

cartList.addEventListener('change', (e) => {
  if (!e.target.classList.contains('qty-input')) return;
  const id = e.target.closest('.cart-item').dataset.id;
  const val = parseInt(e.target.value, 10);
  isNaN(val) || val <= 0 ? cart.delete(id) : (cart.get(id).qty = val);
  saveCart();
  renderCart();
});

function getCalculationData() {
  const shifts = Math.max(0.5, parseFloat(shiftsInput.value) || 1);
  const discount = Math.min(100, Math.max(0, parseFloat(discountInput.value) || 0));
  let baseSum = 0;
  cart.forEach(({ item, qty }) => (baseSum += item.price * qty));
  const subtotal = baseSum * shifts;
  return { shifts, discount, subtotal, total: subtotal * (1 - discount / 100) };
}

function recalculateTotals() {
  const { subtotal, total } = getCalculationData();
  subtotalValue.textContent = `${Math.round(subtotal).toLocaleString('ru-RU')} ₽`;
  totalValue.textContent = `${Math.round(total).toLocaleString('ru-RU')} ₽`;
}

shiftsInput.addEventListener('input', recalculateTotals);
discountInput.addEventListener('input', recalculateTotals);
clearCartBtn.addEventListener('click', () => { cart.clear(); saveCart(); renderCart(); });
exportPdfBtn.addEventListener('click', () => window.exportToPdf(cart, getCalculationData()));
exportExcelBtn.addEventListener('click', () => window.exportToExcel(cart, getCalculationData()));

function saveCart() {
  localStorage.setItem(STORAGE_CART, JSON.stringify(Array.from(cart.entries())));
}

(function init() {
  const savedCatalog = localStorage.getItem(STORAGE_CATALOG);
  const savedMeta = localStorage.getItem(STORAGE_META);
  const savedCart = localStorage.getItem(STORAGE_CART);
  if (savedCatalog) catalog = JSON.parse(savedCatalog);
  if (savedMeta) updateStatusUI(JSON.parse(savedMeta));
  if (savedCart) cart = new Map(JSON.parse(savedCart));
  if (window.initCatalogView) {
    catalogView = window.initCatalogView(() => catalog, () => cart, addItemToCart);
  }
  renderCart();
})();
