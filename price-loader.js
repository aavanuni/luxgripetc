const safeStorage = window.safeStorage || (function () {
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
      safeStorage.setItem(STORAGE_CATALOG, JSON.stringify(compactCatalog));
      safeStorage.setItem(STORAGE_META, JSON.stringify(meta));
      safeStorage.setItem(STORAGE_CUSTOM, isCustom ? '1' : '0');
    } catch (err) {
      console.warn('safeStorage переполнен или недоступен, очищаем кэш прайса:', err);
      safeStorage.removeItem(STORAGE_CATALOG);
      safeStorage.setItem(STORAGE_META, JSON.stringify(meta));
      safeStorage.setItem(STORAGE_CUSTOM, isCustom ? '1' : '0');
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
    const isCustomSaved = safeStorage.getItem(STORAGE_CUSTOM) === '1';
    if (isCustomSaved) return;

    try {
      const response = await fetch(`./price.xlsx?v=${Date.now()}`);
      if (!response.ok) {
        if (!safeStorage.getItem(STORAGE_META)) updateStatusUI(null);
        return;
      }
      const workbook = XLSX.read(await response.arrayBuffer(), { type: 'array' });
      const parsed = parseWorkbook(workbook);
      if (parsed.length > 0) {
        applyParsed(parsed, false);
      } else if (!safeStorage.getItem(STORAGE_META)) {
        updateStatusUI(null);
      }
    } catch (err) {
      console.log('Офлайн-режим или локальный запуск: используем сохранённый прайс');
      if (!safeStorage.getItem(STORAGE_META)) {
        updateStatusUI(null);
      }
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
      safeStorage.setItem(STORAGE_CUSTOM, '0');
      if (priceStatus) priceStatus.textContent = 'Загрузка базового прайса...';
      loadDefaultPrice();
    });
  }

  try {
    const savedMeta = safeStorage.getItem(STORAGE_META);
    if (savedMeta) updateStatusUI(JSON.parse(savedMeta));
  } catch (err) {
    safeStorage.removeItem(STORAGE_META);
  }

  return { loadDefaultPrice };
};
