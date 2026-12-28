window.setupPriceManager = function (options) {
  const { STORAGE_CATALOG, STORAGE_META, STORAGE_CUSTOM, parseWorkbook, normalizeText, onCatalogReady } = options;

  const excelInput = document.getElementById('excelInput');
  const resetPriceBtn = document.getElementById('resetPriceBtn');
  const priceStatus = document.getElementById('priceStatus');

  function updateStatusUI(meta) {
    if (!meta) {
      priceStatus.textContent = 'Прайс не загружен';
      if (resetPriceBtn) resetPriceBtn.hidden = true;
      return;
    }
    const label = meta.isCustom ? 'Свой прайс' : 'Базовый прайс';
    priceStatus.textContent = `${label}: ${meta.count} поз. (${meta.updatedAt})`;
    if (resetPriceBtn) resetPriceBtn.hidden = !meta.isCustom;
  }

  function applyParsed(parsed, isCustom) {
    const meta = {
      count: parsed.length,
      updatedAt: new Date().toLocaleDateString('ru-RU'),
      isCustom
    };
    localStorage.setItem(STORAGE_CATALOG, JSON.stringify(parsed));
    localStorage.setItem(STORAGE_META, JSON.stringify(meta));
    localStorage.setItem(STORAGE_CUSTOM, isCustom ? '1' : '0');
    updateStatusUI(meta);
    onCatalogReady(parsed, normalizeText);
  }

  async function loadDefaultPrice() {
    if (localStorage.getItem(STORAGE_CUSTOM) === '1') return;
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

  excelInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const parsed = parseWorkbook(workbook);
    if (parsed.length === 0) {
      alert('Не удалось найти позиции с ценами. Проверьте формат файла.');
      return;
    }
    applyParsed(parsed, true);
    excelInput.value = '';
  });

  if (resetPriceBtn) {
    resetPriceBtn.addEventListener('click', () => {
      localStorage.setItem(STORAGE_CUSTOM, '0');
      priceStatus.textContent = 'Загрузка базового прайса...';
      loadDefaultPrice();
    });
  }

  const savedMeta = localStorage.getItem(STORAGE_META);
  if (savedMeta) updateStatusUI(JSON.parse(savedMeta));

  return { loadDefaultPrice };
};
