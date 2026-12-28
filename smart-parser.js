(function (global) {
  'use strict';

  const SYNONYM_RULES = [
    [/скай\s*панел[ьи]?/gi, 'skypanel'],
    [/орбитер/gi, 'orbiter'],
    [/астер[аы]?\s*титан/gi, 'astera titan tube'],
    [/титан\s*тьюб|титаны?/gi, 'titan tube'],
    [/гелиос/gi, 'helios'],
    [/гиперион/gi, 'hyperion'],
    [/си[\s-]*стенд[ы]?|систенд[ы]?/gi, 'c-stand'],
    [/хай\s*роллер/gi, 'high roller'],
    [/лоу\s*бой/gi, 'low boy'],
    [/комбо\s*стенд/gi, 'combo stand'],
    [/флопп?и/gi, 'floppy'],
    [/сенд\s*б[эе]г[и]?|сэнд\s*б[эе]г[и]?|sandbags?/gi, 'sand bag'],
    [/апутур[аы]?|эпьючер/gi, 'aputure'],
    [/амаран/gi, 'amaran'],
    [/шторм/gi, 'storm'],
    [/инфинибар/gi, 'infinibar'],
    [/арри/gi, 'arri'],
    [/вортекс/gi, 'vortex'],
    [/кремсоу?рс|кримсоу?рс/gi, 'creamsource'],
    [/нанолайт|нанлайт|нанлюкс/gi, 'nanlite nanlux'],
    [/эвок|ивок/gi, 'evoke'],
    [/дайно/gi, 'dyno'],
    [/паво\s*тьюб/gi, 'pavotube'],
    [/паво\s*слим/gi, 'pavoslim'],
    [/дедолайт|дедик[и]?|дедо\b/gi, 'dedolight'],
    [/кино\s*фло|кинофло/gi, 'kinoflo'],
    [/лайт\s*мат/gi, 'litemat'],
    [/джокер[\s-]*баг|джокер/gi, 'joker bug'],
    [/френел[ья]?/gi, 'fresnel'],
    [/хми|хмай/gi, 'hmi'],
    [/диммер/gi, 'dimmer'],
    [/сплиттер/gi, 'splitter'],
    [/фрост[\s-]*рам[аы]?/gi, 'фростовая рама'],
    [/флаг[и]?/gi, 'flag'],
    [/каппа|капа/gi, 'cable cross'],
    [/спансет[ы]?/gi, 'spanset'],
    [/чекел[ьи]|шакл[ы]?/gi, 'чекель'],
    [/матрас[ы]?/gi, 'матрас pipe'],
    [/пауэркон/gi, 'powercon'],
    [/сокапекс/gi, 'socapex'],
    [/стингер[ы]?|stingers?/gi, 'удлинитель schuko'],
    [/эппл\s*бокс[ы]?|apple\s*box(?:es)?/gi, 'apple box'],
    [/карделлини|cardellini|mafer/gi, 'mathelini clamp'],
    [/дайк|дым[\s-]*машин[аы]?|hazer|хейзер/gi, 'дыммашина'],
    [/ветродуй|windmachine/gi, 'ветродуй'],
    [/ультрабаунс/gi, 'ultra bounce'],
    [/фристайл/gi, 'freestyle']
  ];

  const TRANSLIT_MAP = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
    'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
    'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
  };

  const STOP_WORDS = new Set([
    'dlya', 'для', 'na', 'на', 'pod', 'под', 's', 'с', 'so', 'со', 'i', 'и',
    'v', 'в', 'k', 'к', 'ot', 'от', 'po', 'по', 'bez', 'без', 'for', 'with', 'and', 'to', 'of', 'the', 'a', 'nabor', 'komplekt'
  ]);

  function toLatinIndex(str) {
    let s = String(str || '').toLowerCase().trim();
    SYNONYM_RULES.forEach(([regex, replacement]) => {
      s = s.replace(regex, replacement);
    });
    // Склеиваем размеры 40" x 40" -> 40x40
    s = s.replace(/(\d+)\s*["'”′’]?\s*[xх*×]\s*(\d+)\s*["'”′’]?/gi, '$1x$2');
    // Нормализуем диапазоны с единицами измерения: "2-2,5 м" -> "2m 2.5m", "1,4-2м" -> "1.4m 2m"
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)\s*(м|m|см|cm|мм|mm|а|a|в|v|вт|w|квт|kw|кг|kg|ft)(?![a-zа-яё])/gi, (_, n1, n2, unit) => {
      const uMap = { 'м': 'm', 'см': 'cm', 'мм': 'mm', 'а': 'a', 'в': 'v', 'вт': 'w', 'квт': 'kw', 'кг': 'kg' };
      const uNorm = uMap[unit.toLowerCase()] || unit.toLowerCase();
      return `${n1.replace(',', '.')}${uNorm} ${n2.replace(',', '.')}${uNorm}`;
    });
    // Симметричная нормализация одиночных единиц измерения с пробелом и без: "2 м" -> "2m", "63 А" -> "63a"
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*(м|m|см|cm|мм|mm|а|a|в|v|вт|w|квт|kw|кг|kg|ft)(?![a-zа-яё])/gi, (_, num, unit) => {
      const uMap = { 'м': 'm', 'см': 'cm', 'мм': 'mm', 'а': 'a', 'в': 'v', 'вт': 'w', 'квт': 'kw', 'кг': 'kg' };
      const uNorm = uMap[unit.toLowerCase()] || unit.toLowerCase();
      return `${num.replace(',', '.')}${uNorm}`;
    });
    // Переводим русскую 'х' перед цифрой в модели (х21, х23) в латинскую 'x'
    s = s.replace(/(^|\s)х(\d{1,3})\b/gi, '$1x$2');
    s = s.replace(/[а-яё]/g, (ch) => TRANSLIT_MAP[ch] || ch);
    s = s.replace(/\b([a-z]{1,2})[\s-]+(\d{1,4}[a-z]?)\b/g, '$1$2');
    s = s.replace(/\b(vortex|dyno|forza|evoke|pavotube|pavoslim|infinibar|amaran|storm|nova|titan|helios|hyperion|arri|arrimax|arrisun)\s+(\d{1,4}[a-z]?)\b/gi, '$1$2');
    return s.replace(/[-_/\\.,()"'«»′”’]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function parsePriceNumber(val) {
    if (typeof val === 'number') return val;
    if (val === null || val === undefined || val === '') return NaN;
    const cleaned = String(val).replace(/\s+/g, '').replace(',', '.').replace(/[^\d.]/g, '');
    return cleaned ? parseFloat(cleaned) : NaN;
  }

  function parseWorkbookSmart(workbook, baseNormalizeFn) {
    const normFn = baseNormalizeFn || ((s) => String(s || '').toLowerCase().replace(/ё/g, 'е').trim());
    const items = [];
    let idCounter = 1;

    const nameHeaderRegex = /^(наименование|позиция|прибор|оборудование|название|товар|состав|description|item|name|equipment)\b/i;
    const priceHeaderRegex = /^(цена|ставка|тариф|смена|стоимость|rate|price|cost)\b/i;
    const ignoreHeaderRegex = /^(№|#|артикул|код|ед\.?\s*изм|примечание|комментарий|кол-во|количество|sku|unit|note|qty)\b/i;

    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true });
      if (!rows.length) return;

      let currentCategory = sheetName;
      let mappedPairs = null;

      for (let r = 0; r < Math.min(rows.length, 25); r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;

        const nameCols = [];
        const priceCols = [];

        row.forEach((cell, cIdx) => {
          const text = String(cell || '').replace(/\s+/g, ' ').trim();
          if (!text) return;
          if (nameHeaderRegex.test(text)) nameCols.push(cIdx);
          else if (priceHeaderRegex.test(text)) priceCols.push(cIdx);
        });

        if (nameCols.length > 0 && priceCols.length > 0) {
          const pairs = [];
          nameCols.forEach((nCol) => {
            const pCol = priceCols.find((p) => p > nCol && !nameCols.some((otherN) => otherN > nCol && otherN < p));
            if (pCol !== undefined) {
              pairs.push({ nameCol: nCol, priceCol: pCol });
            }
          });
          if (pairs.length > 0) {
            mappedPairs = pairs;
            break;
          }
        }
      }

      rows.forEach((row) => {
        if (!Array.isArray(row)) return;
        const nonEmptyCells = row
          .map((cell, idx) => ({ idx, val: cell, str: String(cell ?? '').replace(/\s+/g, ' ').trim() }))
          .filter((c) => c.str !== '');

        if (!nonEmptyCells.length) return;

        if (nonEmptyCells.length === 1 && typeof nonEmptyCells[0].val !== 'number') {
          const singleStr = nonEmptyCells[0].str;
          if (
            singleStr.length >= 2 &&
            !nameHeaderRegex.test(singleStr) &&
            !priceHeaderRegex.test(singleStr) &&
            !/^(прайс|итого|total|сумма|всего)\b/i.test(singleStr)
          ) {
            currentCategory = singleStr;
          }
          return;
        }

        if (mappedPairs) {
          mappedPairs.forEach(({ nameCol, priceCol }) => {
            const rawName = row[nameCol];
            const rawPrice = row[priceCol];
            if (rawName === '' || rawName === null || rawName === undefined || typeof rawName === 'number') return;

            const nameStr = String(rawName).replace(/\s+/g, ' ').trim();
            if (nameStr.length < 2 || nameHeaderRegex.test(nameStr) || ignoreHeaderRegex.test(nameStr)) return;
            if (/^(итого|total|сумма|всего)\b/i.test(nameStr)) return;

            const price = parsePriceNumber(rawPrice);
            if (!isNaN(price) && price > 0) {
              items.push({
                id: `item_${idCounter++}`,
                name: nameStr,
                category: currentCategory,
                price: price,
                searchIndex: `${normFn(nameStr)} ${normFn(currentCategory)} ${toLatinIndex(nameStr)}`
              });
            }
          });
          return;
        }

        for (let col = 0; col < row.length; col++) {
          const rawName = row[col];
          if (rawName === '' || rawName === null || rawName === undefined || typeof rawName === 'number') continue;

          const nameStr = String(rawName).replace(/\s+/g, ' ').trim();
          if (nameStr.length < 2 || nameHeaderRegex.test(nameStr) || priceHeaderRegex.test(nameStr) || ignoreHeaderRegex.test(nameStr)) continue;
          if (/^(прайс|итого|total|сумма|всего)\b/i.test(nameStr)) continue;

          let foundPrice = NaN;
          let offset = 1;

          for (let k = 1; k <= 3; k++) {
            if (col + k >= row.length) break;
            const cellVal = row[col + k];
            if (cellVal === '' || cellVal === null) continue;
            const p = parsePriceNumber(cellVal);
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
              searchIndex: `${normFn(nameStr)} ${normFn(currentCategory)} ${toLatinIndex(nameStr)}`
            });
            col += offset;
          }
        }
      });
    });

    return items;
  }

  function parseEstimateLines(rawInput) {
    const skipLineRegex = /^(итого|всего|сумма|скидка|персонал|логистика|дополнительно|наименование|позиция|прибор|оборудование|цена|ставка|смен[аы]?|кол-во|количество|ед\.?\s*изм|примечание|комментарий|total|subtotal|discount|item|description|qty|rate|price|department|owner|notes|vendor|packed|camera|electric|grip|sound|lighting|№|#|--+|==+)/i;
    const unitNoiseRegex = /^(?:шт\.?|к-т|компл\.?|ед\.?|pcs\.?|sets?|ea|pkg)$/i;
    const nameColHeaderRegex = /^(наименование|позиция|прибор|оборудование|название|товар|состав|description|item|name|equipment)/i;
    const qtyColHeaderRegex = /^(кол-во|количество|шт|qty|quantity|count|amount)/i;

    const parsed = [];

    if (Array.isArray(rawInput)) {
      let headerRowIdx = -1;
      let nameColIdx = -1;
      let qtyColIdx = -1;

      for (let r = 0; r < Math.min(rawInput.length, 20); r++) {
        const row = rawInput[r];
        if (!Array.isArray(row)) continue;
        const foundName = row.findIndex((c) => nameColHeaderRegex.test(String(c ?? '').trim()));
        if (foundName !== -1) {
          headerRowIdx = r;
          nameColIdx = foundName;
          qtyColIdx = row.findIndex((c) => qtyColHeaderRegex.test(String(c ?? '').trim()));
          break;
        }
      }

      const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;

      for (let r = startRow; r < rawInput.length; r++) {
        const row = rawInput[r];
        if (!Array.isArray(row)) continue;

        const nonEmpty = row.map((c, idx) => ({ idx, str: String(c ?? '').trim() })).filter((x) => x.str !== '');
        if (!nonEmpty.length) continue;

        if (headerRowIdx === -1 && nonEmpty.length === 1) continue;

        let cleanName = '';
        let qty = 1;

        if (nameColIdx !== -1) {
          cleanName = String(row[nameColIdx] ?? '').trim();
          if (!cleanName || cleanName.length < 2 || skipLineRegex.test(cleanName)) continue;

          if (qtyColIdx !== -1 && row[qtyColIdx] !== '' && row[qtyColIdx] !== null) {
            const qVal = parseInt(String(row[qtyColIdx]).replace(/[^\d]/g, ''), 10);
            if (!isNaN(qVal) && qVal > 0 && qVal < 500) qty = qVal;
          } else {
            for (let c = nameColIdx + 1; c < row.length; c++) {
              const cellStr = String(row[c] ?? '').trim();
              if (!cellStr || unitNoiseRegex.test(cellStr) || /см\.?|shift|руб|₽|\$|€/i.test(cellStr)) continue;
              const numMatch = cellStr.match(/^(\d{1,3})(?:\s*(?:шт\.?|pcs\.?|ед\.?|компл\.?|к-т))?$/i);
              if (numMatch) {
                const n = parseInt(numMatch[1], 10);
                if (n > 0 && n < 500) {
                  qty = n;
                  break;
                }
              }
            }
          }
        } else {
          const joined = nonEmpty.map((x) => x.str).join(' | ');
          const sub = parseEstimateLines(joined);
          parsed.push(...sub);
          continue;
        }

        parsed.push({
          rawLine: nonEmpty.map((x) => x.str).join(' | '),
          queryName: cleanName,
          qty
        });
      }

      return parsed;
    }

    const lines = String(rawInput || '').split(/\r?\n/);

    for (let rawLine of lines) {
      let line = String(rawLine || '').trim();
      if (!line || line.length < 2) continue;

      line = line.replace(/^(?:[•●▪*-]\s+|\d{1,3}[.)]\s+)/, '').trim();
      if (!line || skipLineRegex.test(line)) continue;

      let qty = 1;
      let cleanName = line;

      if (line.includes('|') || line.includes('\t')) {
        const parts = line.split(/\||\t/).map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          if (/^\d{1,3}\.?$/.test(parts[0]) && parts.length >= 2) {
            parts.shift();
          }

          const textCandidates = parts.filter(
            (p) => /[a-zа-яё]/i.test(p) && !skipLineRegex.test(p) && !unitNoiseRegex.test(p)
          );
          const textPart = textCandidates[0];

          if (textPart) {
            cleanName = textPart;
            for (const p of parts) {
              if (p === textPart || unitNoiseRegex.test(p)) continue;
              if (/см\.?|shift|руб|₽|\$|€/i.test(p)) continue;
              const numMatch = p.match(/^(\d{1,3})(?:\s*(?:шт\.?|pcs\.?|ед\.?|компл\.?|к-т))?$/i);
              if (numMatch) {
                const n = parseInt(numMatch[1], 10);
                if (n > 0 && n < 500) {
                  qty = n;
                  break;
                }
              }
            }
          }
        }
      } else {
        line = line
          .replace(/(?:[-–—|/]\s*)?\d+(?:[.,]\d+)?\s*(?:смен[аы]?|см\.?|shifts?)\b.*$/i, '')
          .replace(/(?:[-–—|/]\s*)?\d[\d\s]*\s*(?:руб\.?|₽|р\.|rub|usd|\$|€)\b.*$/i, '')
          .trim();

        const prefixMatch = line.match(
          /^(?:\((\d{1,3})\)|(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|к-т)?\s*[xх*×-]\s*|(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|к-т)?\s+(?=[a-zа-яё]{2,}))(.+)$/i
        );

        const suffixMatch = line.match(
          /^(.+?)(?:\s*\((\d{1,3})\)|(?:\s+[-–—]\s*|\s*[xх*×]\s*)(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|компл\.?|к-т|sets?)?|\s+(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|компл\.?|к-т|sets?))$/i
        );

        if (prefixMatch) {
          const parsedQty = parseInt(prefixMatch[1] || prefixMatch[2] || prefixMatch[3], 10);
          if (parsedQty > 0 && parsedQty < 500) {
            qty = parsedQty;
            cleanName = prefixMatch[4].trim();
          }
        } else if (suffixMatch) {
          const parsedQty = parseInt(suffixMatch[2] || suffixMatch[3] || suffixMatch[4], 10);
          if (parsedQty > 0 && parsedQty < 500) {
            cleanName = suffixMatch[1].trim();
            qty = parsedQty;
          }
        }
      }

      cleanName = cleanName.replace(/^[-–—:|]+|[-–—:|]+$/g, '').trim();
      if (!cleanName || cleanName.length < 2 || skipLineRegex.test(cleanName)) continue;

      parsed.push({
        rawLine,
        queryName: cleanName,
        qty
      });
    }

    return parsed;
  }

  function calculateMatchScore(queryLat, itemLat, queryRawNorm, itemRawNorm) {
    if (!queryLat || !itemLat) return 0;
    if (queryLat === itemLat || queryRawNorm === itemRawNorm) return 1.0;

    const qTokens = queryLat.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    const iTokens = itemLat.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    if (!qTokens.length || !iTokens.length) return 0;

    if (qTokens.length === 1 && /\d/.test(qTokens[0])) {
      const code = qTokens[0];
      if (iTokens.includes(code)) {
        return 0.92;
      }
      if (iTokens.some((it) => it.endsWith(code) || it.startsWith(code))) {
        return 0.85;
      }
    }

    if (queryLat.length >= 4 && itemLat.includes(queryLat)) {
      const lengthRatio = Math.min(1, queryLat.length / itemLat.length);
      return 0.85 + lengthRatio * 0.13;
    }

    let matchedWeight = 0;
    let totalWeight = 0;

    for (const qt of qTokens) {
      const hasDigit = /\d/.test(qt);
      const weight = hasDigit ? 2.0 : 1.0;
      totalWeight += weight;

      const exactHit = iTokens.some((it) => it === qt);
      if (exactHit) {
        matchedWeight += weight;
        continue;
      }

      const modelSubHit = hasDigit && iTokens.some((it) => it.endsWith(qt) || it.startsWith(qt));
      if (modelSubHit) {
        matchedWeight += weight * 0.92;
        continue;
      }

      const partialHit = iTokens.some(
        (it) => (qt.length >= 3 && it.startsWith(qt)) || (it.length >= 3 && qt.startsWith(it))
      );
      if (partialHit) {
        matchedWeight += weight * 0.8;
      }
    }

    const recall = totalWeight > 0 ? matchedWeight / totalWeight : 0;
    const precision = qTokens.filter((qt) => iTokens.some((it) => it === qt || it.includes(qt))).length / iTokens.length;

    return recall * 0.9 + precision * 0.1;
  }

  function matchEstimateWithCatalog(parsedLines, catalog) {
    // Всегда строим актуальный индекс по названиям каталога на лету (защита от старого кэша в localStorage)
    const indexedCatalog = catalog.map((item) => {
      const freshLat = toLatinIndex(item.name);
      item.searchIndex = `${String(item.name || '').toLowerCase()} ${freshLat}`;
      return {
        item,
        lat: freshLat,
        rawNorm: String(item.name || '').toLowerCase().replace(/ё/g, 'е').trim()
      };
    });

    return parsedLines.map((entry, idx) => {
      const qLat = toLatinIndex(entry.queryName);
      const qRawNorm = String(entry.queryName || '').toLowerCase().replace(/ё/g, 'е').trim();

      const scored = indexedCatalog
        .map((cand) => ({
          item: cand.item,
          score: calculateMatchScore(qLat, cand.lat, qRawNorm, cand.rawNorm)
        }))
        .filter((x) => x.score >= 0.38)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      let status = 'unmatched';
      if (scored.length > 0) {
        status = scored[0].score >= 0.82 ? 'exact' : 'uncertain';
      }

      return {
        rowId: idx,
        rawLine: entry.rawLine,
        queryName: entry.queryName,
        qty: entry.qty,
        status,
        candidates: scored.map((s) => s.item),
        selectedItemId: scored.length > 0 ? scored[0].item.id : '__custom__',
        customName: entry.queryName,
        customPrice: 0,
        checked: true
      };
    });
  }

  global.SmartParser = {
    toLatinIndex,
    parseWorkbookSmart,
    parseEstimateLines,
    matchEstimateWithCatalog
  };
})(window);
