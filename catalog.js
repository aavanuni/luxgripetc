window.initCatalogView = function (getCatalog, getCart, onAddItem) {
  const toggleBtn = document.getElementById('toggleCatalogBtn');
  const toggleIcon = document.getElementById('catalogToggleIcon');
  const box = document.getElementById('catalogCategories');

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
            <span>${catName}</span>
            <span class="cat-count">${items.length} поз. ▾</span>
          </button>
          <div class="cat-items" id="cat_items_${idx}" hidden></div>
        </div>`;
      idx++;
    });

    box.innerHTML = html;
    box._groups = Array.from(groups.values());
  }

  toggleBtn.addEventListener('click', () => {
    const opening = box.hidden;
    box.hidden = !opening;
    toggleIcon.textContent = opening ? '▲' : '▼';
    if (opening) renderGroups();
  });

  box.addEventListener('click', (e) => {
    const header = e.target.closest('.cat-header');
    if (header) {
      const idx = header.dataset.catIdx;
      const list = document.getElementById(`cat_items_${idx}`);
      const opening = list.hidden;
      list.hidden = !opening;
      if (opening && !list.innerHTML) {
        const cart = getCart();
        list.innerHTML = (box._groups[idx] || []).map((item) => {
          const inCart = cart.get(item.id);
          const badge = inCart ? `<span class="result-badge">В списке: ${inCart.qty} шт.</span>` : '';
          return `<div class="cat-item-row" data-id="${item.id}"><div class="result-name">${item.name}</div><div class="result-right"><div class="result-price">${item.price.toLocaleString('ru-RU')} ₽</div>${badge}</div></div>`;
        }).join('');
      }
      return;
    }

    const row = e.target.closest('.cat-item-row');
    if (row && row.dataset.id) {
      onAddItem(row.dataset.id);
      const inCart = getCart().get(row.dataset.id);
      const right = row.querySelector('.result-right');
      let badge = right.querySelector('.result-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'result-badge';
        right.appendChild(badge);
      }
      badge.textContent = `В списке: ${inCart.qty} шт.`;
    }
  });

  return { refresh: renderGroups };
};
