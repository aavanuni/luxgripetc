window.initCatalogView = function (getCatalog, getCart, onAddItem, onSetItemQty) {
  const toggleBtn = document.getElementById('toggleCatalogBtn');
  const toggleIcon = document.getElementById('catalogToggleIcon');
  const box = document.getElementById('catalogCategories');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRightControl(item, inCart) {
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

  function renderCategoryItems(listEl, items) {
    const cart = getCart();
    listEl.innerHTML = items.map((item) => {
      const inCart = cart.get(item.id);
      return `
        <div class="cat-item-row ${inCart ? 'in-cart-row' : ''}" data-id="${escapeHtml(item.id)}">
          <div class="result-name">${escapeHtml(item.name)}</div>
          ${renderRightControl(item, inCart)}
        </div>
      `;
    }).join('');
  }

  function renderGroups() {
    const catalog = getCatalog();
    if (!catalog.length) {
      box.innerHTML = `<div class="empty-state">Сначала загрузите Excel-прайс</div>`;
      return;
    }

    const groups = new Map();
    catalog.forEach((item) => {
      if (!groups.has(item.category)) groups.set(item.category, []);
      groups.get(item.category).push(item);
    });

    let html = '';
    let idx = 0;
    groups.forEach((items, catName) => {
      html += `
        <div class="cat-group">
          <button type="button" class="cat-header" data-cat-idx="${idx}">
            <span>${escapeHtml(catName)}</span>
            <span class="cat-count">${items.length} поз. ▾</span>
          </button>
          <div class="cat-items" id="cat_items_${idx}" hidden></div>
        </div>`;
      idx++;
    });

    box.innerHTML = html;
    box._groups = Array.from(groups.values());
  }

  function syncOpenRows() {
    if (!box || box.hidden || !box._groups) return;
    const cart = getCart();
    const catalogMap = new Map(getCatalog().map((it) => [it.id, it]));

    box.querySelectorAll('.cat-item-row').forEach((row) => {
      const id = row.dataset.id;
      const item = catalogMap.get(id);
      if (!item) return;
      const inCart = cart.get(id);
      const rightEl = row.querySelector('.result-right');
      if (rightEl) {
        rightEl.outerHTML = renderRightControl(item, inCart);
      }
      row.classList.toggle('in-cart-row', Boolean(inCart));
    });
  }

  toggleBtn.addEventListener('click', () => {
    const opening = box.hidden;
    box.hidden = !opening;
    toggleIcon.textContent = opening ? '▲' : '▼';
    if (opening) renderGroups();
  });

  box.addEventListener('click', (e) => {
    e.stopPropagation();

    const inlineBtn = e.target.closest('.inline-qty-btn');
    if (inlineBtn) {
      const ctrlBox = inlineBtn.closest('.inline-qty-box');
      const id = ctrlBox.dataset.id;
      const inCart = getCart().get(id);
      const currentQty = inCart ? inCart.qty : 0;
      const nextQty = inlineBtn.dataset.inlineAction === 'inc' ? currentQty + 1 : Math.max(0, currentQty - 1);
      if (typeof onSetItemQty === 'function') {
        onSetItemQty(id, nextQty);
      }
      syncOpenRows();
      return;
    }

    if (e.target.closest('.inline-qty-input')) {
      return;
    }

    const header = e.target.closest('.cat-header');
    if (header) {
      const idx = header.dataset.catIdx;
      const list = document.getElementById(`cat_items_${idx}`);
      const opening = list.hidden;
      list.hidden = !opening;
      if (opening) {
        renderCategoryItems(list, box._groups[idx] || []);
      }
      return;
    }

    const row = e.target.closest('.cat-item-row');
    if (row && row.dataset.id) {
      const id = row.dataset.id;
      const inCart = getCart().get(id);
      if (!inCart) {
        onAddItem(id);
        syncOpenRows();
      }
    }
  });

  box.addEventListener('change', (e) => {
    if (!e.target.classList.contains('inline-qty-input')) return;
    e.stopPropagation();
    const ctrlBox = e.target.closest('.inline-qty-box');
    const id = ctrlBox.dataset.id;
    const val = parseInt(e.target.value, 10);
    const nextQty = isNaN(val) || val <= 0 ? 0 : val;
    if (typeof onSetItemQty === 'function') {
      onSetItemQty(id, nextQty);
    }
    syncOpenRows();
  });

  return {
    refresh: renderGroups,
    sync: syncOpenRows
  };
};
