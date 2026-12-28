window.setupPriceManager = function (options) {
  const { STORAGE_CATALOG, STORAGE_META, STORAGE_CUSTOM, parseWorkbook, normalizeText, onCatalogReady } = options;

  const excelInput = document.getElementById('excelInput');
  const resetPriceBtn = document.getElementById('resetPriceBtn');
  const priceStatus = document.getElementById('priceStatus');

  function updateStatusUI(meta) {
    if (!priceStatus) return;
    if (!meta) {
      priceStatus.textContent = 'Прайс не загружен';
      if (resetPriceBtn) resetPriceBtn.hidden = true;
      return;
    }
    const label = meta.isCustom ? 'Свой прайс' : 'Базовый прайс';
    priceStatus.textContent = `${label}: ${meta.count} поз. (${meta.updatedAt})`;
    if (resetPriceBtn) resetPriceBtn.hidden = !meta.isCustom;
  }

  function saveCatalogSafely(parsed, meta, isCustom) {
    try {
      const compactCatalog = parsed.map(({ id, name, category, price }) => ({
        id,
        name,
        category,
        price
      }));
      localStorage.setItem(STORAGE_CATALOG, JSON.stringify(compactCatalog));
      localStorage.setItem(STORAGE_META, JSON.stringify(meta));
      localStorage.setItem(STORAGE_CUSTOM, isCustom ? '1' : '0');
    } catch (err) {
      console.warn('localStorage переполнен или недоступен в Safari, очищаем старый кэш прайса:', err);
      try {
        localStorage.removeItem(STORAGE_CATALOG);
        localStorage.setItem(STORAGE_META, JSON.stringify(meta));
        localStorage.setItem(STORAGE_CUSTOM, isCustom ? '1' : '0');
      } catch (e) {}
    }
  }

  function applyParsed(parsed, isCustom) {
    const meta = {
      count: parsed.length,
      updatedAt: new Date().toLocaleDateString('ru-RU'),
      isCustom
    };
    updateStatusUI(meta);
    onCatalogReady(parsed, normalizeText);
    saveCatalogSafely(parsed, meta, isCustom);
  }

  async function loadDefaultPrice() {
    let isCustomSaved = false;
    try {
      isCustomSaved = localStorage.getItem(STORAGE_CUSTOM) === '1';
    } catch (e) {}
    if (isCustomSaved) return;

    try {
      const response = await fetch(`./price.xlsx?v=${Date.now()}`);
      if (!response.ok) return;
      const workbook = XLSX.read(await response.arrayBuffer(), { type: 'array' });
      const parsed = parseWorkbook(workbook);
      if (parsed.length > 0) applyParsed(parsed, false);
    } catch (err) {
      console.log('Офлайн-режим: используем сохранённый прайс');
    }
  }

  if (excelInput) {
    excelInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const parsed = parseWorkbook(workbook);
        if (parsed.length === 0) {
          alert('Не удалось найти позиции с ценами. Проверьте формат файла.');
          return;
        }
        applyParsed(parsed, true);
      } catch (err) {
        alert('Ошибка при чтении Excel-файла.');
      }
      excelInput.value = '';
    });
  }

  if (resetPriceBtn) {
    resetPriceBtn.addEventListener('click', () => {
      try {
        localStorage.setItem(STORAGE_CUSTOM, '0');
      } catch (e) {}
      if (priceStatus) priceStatus.textContent = 'Загрузка базового прайса...';
      loadDefaultPrice();
    });
  }

  try {
    const savedMeta = localStorage.getItem(STORAGE_META);
    if (savedMeta) updateStatusUI(JSON.parse(savedMeta));
  } catch (err) {
    try {
      localStorage.removeItem(STORAGE_META);
    } catch (e) {}
  }

  return { loadDefaultPrice };
};
