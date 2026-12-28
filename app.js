const safeStorage = (function () {
  const memoryStorage = Object.create(null);

  return {
    getItem(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (err) {
        return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
      }
    },
    setItem(key, value) {
      const strVal = String(value);
      memoryStorage[key] = strVal;
      try {
        window.localStorage.setItem(key, strVal);
      } catch (err) {
      }
    },
    removeItem(key) {
      delete memoryStorage[key];
      try {
        window.localStorage.removeItem(key);
      } catch (err) {
      }
    }
  };
})();

window.safeStorage = safeStorage;

const STORAGE_CATALOG = 'light_calc_catalog_v1';
const STORAGE_META = 'light_calc_meta_v1';
const STORAGE_CART = 'light_calc_cart_v1';
const STORAGE_CUSTOM = 'light_calc_is_custom_v1';

let catalog = [];
let cart = new Map();
let catalogView = null;
let collapsedCategories = new Set();
let cartFilterQuery = '';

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

const toggleCartFilterBtn = document.getElementById('toggleCartFilterBtn');
const cartFilterBar = document.getElementById('cartFilterBar');
const cartFilterInput = document.getElementById('cartFilterInput');
const clearCartFilterBtn = document.getElementById('clearCartFilterBtn');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
}

function normalizeText(str) {
  return String(str || '').toLowerCase().replace(/ё/g, 'е').replace(/[-_/\\.,()]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function rebuildCatalogIndex(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => {
    const base = normalizeText(`${item.name || ''} ${item.category || ''}`);
    const lat = window.SmartParser && typeof window.SmartParser.toLatinIndex === 'function'
      ? window.SmartParser.toLatinIndex(`${item.name || ''} ${item.category || ''}`)
      : base;
    return {
      ...item,
      searchIndex: `${base} ${lat}`.trim()
    };
  });
}

function parsePrice(val) {
  if (typeof val === 'number') return val;
  if (!val) return NaN;
  return parseFloat(String(val).replace(/\s+/g, '').replace(',', '.').replace(/[^\d.]/g, ''));
}

function parseWorkbook(workbook) {
  if (window.SmartParser && typeof window.SmartParser.parseWorkbookSmart === 'function') {
    return window.SmartParser.parseWorkbookSmart(workbook, normalizeText);
  }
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

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function addItemToCart(itemId, addQty = 1) {
  const item = catalog.find((it) => it.id === itemId);
  if (!item) return;
  const existing = cart.get(item.id);
  if (existing) {
    existing.qty += addQty;
  } else {
    cart.set(item.id, { item: { ...item }, qty: addQty });
  }
  saveCart();
  renderCart();
  if (catalogView && typeof catalogView.sync === 'function') {
    catalogView.sync();
  }
}

function setItemQtyInCart(itemId, newQty) {
  const qty = Math.max(0, Math.round(Number(newQty) || 0));
  if (qty <= 0) {
    cart.delete(itemId);
  } else {
    const existing = cart.get(itemId);
    if (existing) {
      existing.qty = qty;
    } else {
      const item = catalog.find((it) => it.id === itemId);
      if (!item) return;
      cart.set(item.id, { item: { ...item }, qty });
    }
  }
  saveCart();
  renderCart();
  if (catalogView && typeof catalogView.sync === 'function') {
    catalogView.sync();
  }
}

function renderInlineQtyControl(item, inCart) {
  const qty = inCart ? inCart.qty : 0;
  return `
    <div class="result-right">
      <div class="result-price">${item.price.toLocaleString('ru-RU')} ₽</div>
      <div class="inline-qty-box ${qty > 0 ? 'has-qty' : 'hover-only'}" data-id="${escapeHtml(item.id)}">
        <button type="button" class="inline-qty-btn" data-inline-action="dec" title="Уменьшить">−</button>
        <input type="number" class="inline-qty-input" min="0" value="${qty}">
        <button type="button" class="inline-qty-btn" data-inline-action="inc" title="Увеличить">+</button>
      </div>
    </div>
  `;
}

function performSearch(query) {
  if (!searchResults) return;
  const norm = normalizeText(query);
  if (!norm) {
    searchResults.hidden = true;
    return;
  }
  const latNorm = window.SmartParser && typeof window.SmartParser.toLatinIndex === 'function'
    ? window.SmartParser.toLatinIndex(query)
    : norm;
  const tokens = latNorm.split(' ').filter(Boolean);
  const matches = [];
  for (let i = 0; i < catalog.length; i++) {
    const idxStr = catalog[i].searchIndex || normalizeText(`${catalog[i].name} ${catalog[i].category}`);
    if (tokens.every((t) => idxStr.includes(t))) {
      matches.push(catalog[i]);
      if (matches.length >= 30) break;
    }
  }
  searchResults.innerHTML = matches.length === 0
    ? `<div class="result-item"><span class="result-cat">${catalog.length === 0 ? 'Прайс ещё загружается...' : 'Ничего не найдено'}</span></div>`
    : matches.map((item) => {
        const inCart = cart.get(item.id);
        return `
          <div class="result-item ${inCart ? 'in-cart-row' : ''}" data-id="${escapeHtml(item.id)}">
            <div class="result-left">
              <div class="result-name">${escapeHtml(item.name)}</div>
              <div class="result-cat">${escapeHtml(item.category)}</div>
            </div>
            ${renderInlineQtyControl(item, inCart)}
          </div>
        `;
      }).join('');
  searchResults.hidden = false;
}

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    if (clearSearch) clearSearch.hidden = !e.target.value;
    performSearch(e.target.value);
  });

  searchInput.addEventListener('focus', () => {
    if (searchInput.value) {
      performSearch(searchInput.value);
    }
  });
}

if (clearSearch) {
  clearSearch.addEventListener('click', (e) => {
    e.stopPropagation();
    if (searchInput) searchInput.value = '';
    clearSearch.hidden = true;
    if (searchResults) searchResults.hidden = true;
    if (searchInput) searchInput.focus();
  });
}

if (searchResults) {
  searchResults.addEventListener('click', (e) => {
    e.stopPropagation();

    const inlineBtn = e.target.closest('.inline-qty-btn');
    if (inlineBtn) {
      const ctrlBox = inlineBtn.closest('.inline-qty-box');
      const id = ctrlBox.dataset.id;
      const inCart = cart.get(id);
      const currentQty = inCart ? inCart.qty : 0;
      const nextQty = inlineBtn.dataset.inlineAction === 'inc' ? currentQty + 1 : Math.max(0, currentQty - 1);
      setItemQtyInCart(id, nextQty);
      performSearch(searchInput.value);
      return;
    }

    if (e.target.closest('.inline-qty-input')) {
      return;
    }

    const row = e.target.closest('.result-item');
    if (!row || !row.dataset.id) return;
    addItemToCart(row.dataset.id, 1);
    performSearch(searchInput.value);
  });

  searchResults.addEventListener('change', (e) => {
    if (!e.target.classList.contains('inline-qty-input')) return;
    e.stopPropagation();
    const ctrlBox = e.target.closest('.inline-qty-box');
    const id = ctrlBox.dataset.id;
    const val = parseInt(e.target.value, 10);
    const nextQty = isNaN(val) || val <= 0 ? 0 : val;
    setItemQtyInCart(id, nextQty);
    performSearch(searchInput.value);
  });
}

document.addEventListener('click', (e) => {
  if (searchResults && !e.target.closest('.search-section')) {
    searchResults.hidden = true;
  }
});

function renderCartItemCard(item, qty) {
  const isCustom = item.isCustom || item.category === 'Вне прайса';
  const catPill = isCustom ? `<span class="cart-cat-pill">Вне прайса</span>` : '';
  return `
    <div class="cart-item ${isCustom ? 'is-custom-item' : ''}" data-id="${escapeHtml(item.id)}">
      <div class="cart-info">
        <div class="cart-title">${escapeHtml(item.name)}</div>
        <div class="cart-meta">
          ${catPill}
          <label class="cart-price-edit-wrap" title="Нажмите, чтобы изменить цену за смену">
            <input type="number" class="cart-price-input" min="0" step="10" value="${item.price}">
            <span>₽ / смена</span>
          </label>
        </div>
      </div>
      <div class="qty-controls">
        <button type="button" class="qty-btn" data-action="dec">−</button>
        <input type="number" class="qty-input" min="1" value="${qty}">
        <button type="button" class="qty-btn" data-action="inc">+</button>
        <button type="button" class="remove-item-btn" data-action="remove" title="Удалить позицию">×</button>
      </div>
    </div>
  `;
}

function renderCart() {
  const allEntries = Array.from(cart.values());
  const isEmpty = allEntries.length === 0;

  if (cartEmpty) cartEmpty.hidden = !isEmpty;
  if (exportPdfBtn) exportPdfBtn.disabled = isEmpty;
  if (exportExcelBtn) exportExcelBtn.disabled = isEmpty;

  if (toggleCartFilterBtn) {
    toggleCartFilterBtn.hidden = isEmpty;
    if (isEmpty && cartFilterBar) {
      cartFilterBar.hidden = true;
      cartFilterQuery = '';
      if (cartFilterInput) cartFilterInput.value = '';
    }
  }

  if (isEmpty) {
    if (cartList) cartList.innerHTML = '';
    recalculateTotals();
    return;
  }

  const filterNorm = normalizeText(cartFilterQuery);
  const filterLat = filterNorm && window.SmartParser ? window.SmartParser.toLatinIndex(cartFilterQuery) : filterNorm;
  const filterTokens = filterLat ? filterLat.split(' ').filter(Boolean) : [];

  const filteredEntries = filterTokens.length === 0
    ? allEntries
    : allEntries.filter(({ item }) => {
        const hay = `${normalizeText(item.name)} ${normalizeText(item.category)} ${
          window.SmartParser ? window.SmartParser.toLatinIndex(`${item.name} ${item.category}`) : ''
        }`;
        return filterTokens.every((t) => hay.includes(t));
      });

  if (filteredEntries.length === 0) {
    cartList.innerHTML = `<div class="empty-state">По запросу «${escapeHtml(cartFilterQuery)}» в смете ничего не найдено</div>`;
    recalculateTotals();
    return;
  }

  const groups = new Map();
  filteredEntries.forEach((entry) => {
    const catName = entry.item.category || 'Прочее оборудование';
    if (!groups.has(catName)) groups.set(catName, []);
    groups.get(catName).push(entry);
  });

  let html = '';
  groups.forEach((entries, catName) => {
    const totalUnits = entries.reduce((sum, e) => sum + e.qty, 0);
    const isCollapsed = filterTokens.length === 0 && collapsedCategories.has(catName);

    html += `
      <div class="cart-section-group ${isCollapsed ? 'is-collapsed' : ''}" data-category="${escapeHtml(catName)}">
        <button type="button" class="cart-section-header" data-category="${escapeHtml(catName)}">
          <span class="cart-section-title">${escapeHtml(catName)}</span>
          <span class="cart-section-stats">${entries.length} поз. · ${totalUnits} шт. <span class="cart-section-arrow">${isCollapsed ? '▸' : '▾'}</span></span>
        </button>
        <div class="cart-section-items" ${isCollapsed ? 'hidden' : ''}>
          ${entries.map(({ item, qty }) => renderCartItemCard(item, qty)).join('')}
        </div>
      </div>
    `;
  });

  cartList.innerHTML = html;
  recalculateTotals();
}

if (toggleCartFilterBtn && cartFilterBar && cartFilterInput) {
  toggleCartFilterBtn.addEventListener('click', () => {
    const opening = cartFilterBar.hidden;
    cartFilterBar.hidden = !opening;
    if (opening) {
      cartFilterInput.focus();
    } else {
      cartFilterQuery = '';
      cartFilterInput.value = '';
      renderCart();
    }
  });

  cartFilterInput.addEventListener('input', (e) => {
    cartFilterQuery = e.target.value;
    if (clearCartFilterBtn) clearCartFilterBtn.hidden = !cartFilterQuery;
    renderCart();
  });

  if (clearCartFilterBtn) {
    clearCartFilterBtn.addEventListener('click', () => {
      cartFilterQuery = '';
      cartFilterInput.value = '';
      clearCartFilterBtn.hidden = true;
      renderCart();
      cartFilterInput.focus();
    });
  }
}

if (cartList) {
  cartList.addEventListener('click', (e) => {
    const secHeader = e.target.closest('.cart-section-header');
    if (secHeader) {
      const catName = secHeader.dataset.category;
      if (collapsedCategories.has(catName)) {
        collapsedCategories.delete(catName);
      } else {
        collapsedCategories.add(catName);
      }
      renderCart();
      return;
    }

    const btn = e.target.closest('button');
    if (!btn) return;
    const rowEl = btn.closest('.cart-item');
    if (!rowEl) return;
    const id = rowEl.dataset.id;
    const entry = cart.get(id);
    if (!entry) return;
    if (btn.dataset.action === 'inc') entry.qty += 1;
    if (btn.dataset.action === 'dec' && --entry.qty <= 0) cart.delete(id);
    if (btn.dataset.action === 'remove') cart.delete(id);
    saveCart();
    renderCart();
    if (catalogView && typeof catalogView.sync === 'function') {
      catalogView.sync();
    }
  });

  cartList.addEventListener('change', (e) => {
    const row = e.target.closest('.cart-item');
    if (!row) return;
    const id = row.dataset.id;
    const entry = cart.get(id);
    if (!entry) return;

    if (e.target.classList.contains('qty-input')) {
      const val = parseInt(e.target.value, 10);
      isNaN(val) || val <= 0 ? cart.delete(id) : (entry.qty = val);
      saveCart();
      renderCart();
      if (catalogView && typeof catalogView.sync === 'function') {
        catalogView.sync();
      }
      return;
    }

    if (e.target.classList.contains('cart-price-input')) {
      const newPrice = parseFloat(e.target.value);
      entry.item.price = isNaN(newPrice) || newPrice < 0 ? 0 : Math.round(newPrice);
      saveCart();
      recalculateTotals();
    }
  });

  cartList.addEventListener('input', (e) => {
    if (!e.target.classList.contains('cart-price-input')) return;
    const row = e.target.closest('.cart-item');
    if (!row) return;
    const entry = cart.get(row.dataset.id);
    if (!entry) return;
    const newPrice = parseFloat(e.target.value);
    entry.item.price = isNaN(newPrice) || newPrice < 0 ? 0 : newPrice;
    saveCart();
    recalculateTotals();
  });
}

function getCalculationData() {
  const shifts = Math.max(0.5, parseFloat(shiftsInput ? shiftsInput.value : 1) || 1);
  const discount = Math.min(100, Math.max(0, parseFloat(discountInput ? discountInput.value : 0) || 0));
  let baseSum = 0;
  cart.forEach(({ item, qty }) => (baseSum += item.price * qty));
  const subtotal = baseSum * shifts;
  return { shifts, discount, subtotal, total: subtotal * (1 - discount / 100) };
}

function recalculateTotals() {
  const { subtotal, total } = getCalculationData();
  if (subtotalValue) subtotalValue.textContent = `${Math.round(subtotal).toLocaleString('ru-RU')} ₽`;
  if (totalValue) totalValue.textContent = `${Math.round(total).toLocaleString('ru-RU')} ₽`;
}

if (shiftsInput) shiftsInput.addEventListener('input', recalculateTotals);
if (discountInput) discountInput.addEventListener('input', recalculateTotals);
if (clearCartBtn) {
  clearCartBtn.addEventListener('click', () => {
    cart.clear();
    collapsedCategories.clear();
    saveCart();
    renderCart();
    if (catalogView && typeof catalogView.sync === 'function') {
      catalogView.sync();
    }
  });
}
if (exportPdfBtn) exportPdfBtn.addEventListener('click', () => window.exportToPdf(cart, getCalculationData()));
if (exportExcelBtn) exportExcelBtn.addEventListener('click', () => window.exportToExcel(cart, getCalculationData()));

function saveCart() {
  try {
    safeStorage.setItem(STORAGE_CART, JSON.stringify(Array.from(cart.entries())));
  } catch (err) {
    console.warn('Не удалось сохранить смету в safeStorage:', err);
  }
}

(function setupSmartImportUI() {
  const openBtn = document.getElementById('openImportModalBtn');
  const modal = document.getElementById('importModal');
  const closeBtn = document.getElementById('closeImportModalBtn');
  const tipToggle = document.getElementById('toggleCameraTipBtn');
  const tipBody = document.getElementById('cameraTipBody');

  const inputStep = document.getElementById('importInputStep');
  const previewStep = document.getElementById('importPreviewStep');
  const modeBtns = document.querySelectorAll('.mode-opt');
  const textArea = document.getElementById('importTextArea');
  const fileInput = document.getElementById('importFileInput');
  const fileNameLabel = document.getElementById('importFileName');
  const parseBtn = document.getElementById('parseImportBtn');

  const statsText = document.getElementById('previewStatsText');
  const backBtn = document.getElementById('backToImportInputBtn');
  const matchListEl = document.getElementById('importMatchList');
  const confirmBtn = document.getElementById('confirmImportBtn');

  if (!openBtn || !modal) return;

  let importMode = 'append';
  let importedFileRows = null;
  let currentMatches = [];

  openBtn.addEventListener('click', () => {
    modal.hidden = false;
    inputStep.hidden = false;
    previewStep.hidden = true;
  });

  function closeModal() {
    modal.hidden = true;
  }

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  if (tipToggle && tipBody) {
    tipToggle.addEventListener('click', () => {
      const opening = tipBody.hidden;
      tipBody.hidden = !opening;
      tipToggle.textContent = opening ? 'Скрыть подсказку ▲' : 'Как загрузить рукописный список ▾';
    });
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      importMode = btn.dataset.importMode || 'append';
    });
  });

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    fileNameLabel.textContent = file.name;

    try {
      if (/\.txt$/i.test(file.name)) {
        const txt = await file.text();
        textArea.value = txt;
        importedFileRows = null;
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const allRows = [];
        wb.SheetNames.forEach((name) => {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' });
          allRows.push(...rows);
        });
        importedFileRows = allRows;
      }
    } catch (err) {
      alert('Не удалось прочитать файл. Проверьте формат (.xlsx, .csv, .txt).');
      importedFileRows = null;
    }
  });

  parseBtn.addEventListener('click', () => {
    if (!window.SmartParser) {
      alert('Модуль парсера не загружен. Обновите страницу.');
      return;
    }
    const rawText = textArea.value.trim();
    if (!rawText && !importedFileRows) {
      alert('Вставьте текст списка или выберите файл (.xlsx, .csv, .txt).');
      return;
    }

    let parsedLines = [];
    if (rawText) {
      parsedLines = parsedLines.concat(window.SmartParser.parseEstimateLines(rawText));
    }
    if (importedFileRows) {
      parsedLines = parsedLines.concat(window.SmartParser.parseEstimateLines(importedFileRows));
    }

    if (!parsedLines.length) {
      alert('Не удалось распознать ни одной позиции оборудования. Проверьте текст или файл.');
      return;
    }

    currentMatches = window.SmartParser.matchEstimateWithCatalog(parsedLines, catalog);
    renderMatchPreview();
    inputStep.hidden = true;
    previewStep.hidden = false;
  });

  backBtn.addEventListener('click', () => {
    previewStep.hidden = true;
    inputStep.hidden = false;
  });

  function renderMatchPreview() {
    const exactCount = currentMatches.filter((m) => m.status === 'exact').length;
    const uncertainCount = currentMatches.filter((m) => m.status === 'uncertain').length;
    const unmatchedCount = currentMatches.filter((m) => m.status === 'unmatched').length;

    statsText.textContent = `Всего: ${currentMatches.length} (точно: ${exactCount}, уточнить: ${uncertainCount}, вне прайса: ${unmatchedCount})`;

    matchListEl.innerHTML = currentMatches.map((row) => {
      const optionsHtml = [
        ...row.candidates.map((cand) => {
          const sel = row.selectedItemId === cand.id ? 'selected' : '';
          return `<option value="${escapeHtml(cand.id)}" ${sel}>${escapeHtml(cand.name)} — ${cand.price.toLocaleString('ru-RU')} ₽</option>`;
        }),
        `<option value="__custom__" ${row.selectedItemId === '__custom__' ? 'selected' : ''}>+ Вне прайса: ${escapeHtml(row.customName)} (0 ₽ / вручную)</option>`
      ].join('');

      const isCustomSelected = row.selectedItemId === '__custom__';

      return `
        <div class="match-row status-${row.status}" data-row-id="${row.rowId}">
          <div class="match-row-top">
            <label class="match-check-label" title="${escapeHtml(row.rawLine)}">
              <input type="checkbox" class="match-checked" ${row.checked ? 'checked' : ''}>
              <span class="match-raw-text">${escapeHtml(row.queryName)}</span>
            </label>
            <div class="match-qty-box">
              <span>Кол-во:</span>
              <input type="number" class="match-qty-input" min="1" value="${row.qty}">
            </div>
          </div>
          <div class="match-row-bottom">
            <select class="match-select">${optionsHtml}</select>
            <div class="match-custom-price-wrap" ${isCustomSelected ? '' : 'hidden'}>
              <span>Цена:</span>
              <input type="number" class="match-custom-price" min="0" step="10" value="${row.customPrice}">
              <span>₽</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  matchListEl.addEventListener('change', (e) => {
    const rowEl = e.target.closest('.match-row');
    if (!rowEl) return;
    const rowId = parseInt(rowEl.dataset.rowId, 10);
    const itemData = currentMatches.find((m) => m.rowId === rowId);
    if (!itemData) return;

    if (e.target.classList.contains('match-checked')) {
      itemData.checked = e.target.checked;
    } else if (e.target.classList.contains('match-qty-input')) {
      itemData.qty = Math.max(1, parseInt(e.target.value, 10) || 1);
    } else if (e.target.classList.contains('match-select')) {
      itemData.selectedItemId = e.target.value;
      const customPriceWrap = rowEl.querySelector('.match-custom-price-wrap');
      if (customPriceWrap) {
        customPriceWrap.hidden = itemData.selectedItemId !== '__custom__';
      }
    } else if (e.target.classList.contains('match-custom-price')) {
      itemData.customPrice = Math.max(0, Math.round(parseFloat(e.target.value) || 0));
    }
  });

  confirmBtn.addEventListener('click', () => {
    const selectedRows = currentMatches.filter((m) => m.checked);
    if (!selectedRows.length) {
      alert('Отметьте хотя бы одну позицию для добавления в смету.');
      return;
    }

    if (importMode === 'replace') {
      cart.clear();
      collapsedCategories.clear();
    }

    selectedRows.forEach((row) => {
      if (row.selectedItemId === '__custom__') {
        const customId = `custom_${normalizeText(row.customName) || Date.now() + '_' + row.rowId}`;
        const existing = cart.get(customId);
        if (existing) {
          existing.qty += row.qty;
          if (row.customPrice > 0) existing.item.price = row.customPrice;
        } else {
          cart.set(customId, {
            item: {
              id: customId,
              name: row.customName,
              category: 'Вне прайса',
              price: row.customPrice || 0,
              isCustom: true,
              searchIndex: normalizeText(row.customName)
            },
            qty: row.qty
          });
        }
      } else {
        const catalogItem = catalog.find((it) => it.id === row.selectedItemId);
        if (catalogItem) {
          const existing = cart.get(catalogItem.id);
          if (existing) {
            existing.qty += row.qty;
          } else {
            cart.set(catalogItem.id, { item: { ...catalogItem }, qty: row.qty });
          }
        }
      }
    });

    saveCart();
    renderCart();
    if (catalogView && typeof catalogView.sync === 'function') {
      catalogView.sync();
    }

    textArea.value = '';
    fileInput.value = '';
    fileNameLabel.textContent = 'Файл не выбран';
    importedFileRows = null;
    closeModal();
  });
})();

(function init() {
  try {
    const savedCatalog = safeStorage.getItem(STORAGE_CATALOG);
    if (savedCatalog) {
      const parsedCatalog = JSON.parse(savedCatalog);
      if (Array.isArray(parsedCatalog)) {
        catalog = rebuildCatalogIndex(parsedCatalog);
      } else {
        safeStorage.removeItem(STORAGE_CATALOG);
      }
    }
  } catch (err) {
    console.warn('Сброс повреждённого кэша каталога:', err);
    safeStorage.removeItem(STORAGE_CATALOG);
    catalog = [];
  }

  try {
    const savedCart = safeStorage.getItem(STORAGE_CART);
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      if (Array.isArray(parsedCart)) {
        cart = new Map(parsedCart);
      } else {
        safeStorage.removeItem(STORAGE_CART);
      }
    }
  } catch (err) {
    console.warn('Сброс повреждённого кэша сметы:', err);
    safeStorage.removeItem(STORAGE_CART);
    cart = new Map();
  }

  if (window.initCatalogView) {
    catalogView = window.initCatalogView(
      () => catalog,
      () => cart,
      (id) => addItemToCart(id, 1),
      (id, qty) => setItemQtyInCart(id, qty)
    );
  }
  renderCart();

  if (window.setupPriceManager) {
    const pm = window.setupPriceManager({
      STORAGE_CATALOG,
      STORAGE_META,
      STORAGE_CUSTOM,
      parseWorkbook,
      normalizeText,
      onCatalogReady: (freshCatalog, normFn) => {
        catalog = rebuildCatalogIndex(freshCatalog);
        const priceByName = new Map(catalog.map((it) => [normFn(it.name), it]));
        cart.forEach((entry) => {
          if (entry.item.isCustom) return;
          const fresh = priceByName.get(normFn(entry.item.name));
          if (fresh) entry.item = { ...fresh };
        });
        if (catalogView) catalogView.refresh();
        saveCart();
        renderCart();
        if (searchInput && searchInput.value) {
          performSearch(searchInput.value);
        }
      }
    });
    pm.loadDefaultPrice();
  }
})();
