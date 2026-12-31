(function (global) {
  'use strict';

  const W_START = '(?:^|[\\s,.;:()\\[\\]\\/\\\\\\-–—"\'«»+])';
  const W_END = '(?=$|[\\s,.;:()\\[\\]\\/\\\\\\-–—"\'«»+])';
  const rx = (pattern) => new RegExp(W_START + '(?:' + pattern + ')' + W_END, 'gi');

  const SYNONYM_RULES = [
    [rx('скай[\\s-]*панел[а-я]*|скайпанел[а-я]*|skypanel'), 'skypanel'],
    [rx('орбитер'), 'orbiter'],
    [rx('астер[аы]?[\\s-]*титан[а-я]*'), 'astera titan tube'],
    [rx('титан[\\s-]*тьюб|титан[а-я]*'), 'titan tube'],
    [rx('гелиос[а-я]*'), 'helios'],
    [rx('гиперион[а-я]*'), 'hyperion'],
    [rx('си[\\s-]*стенд[а-я]*|систенд[а-я]*|с[\\s-]*стенд[а-я]*|c[\\s-]*stend[а-я]*'), 'c-stand'],
    [rx('хай[\\s-]*хай[\\s-]*роллер|хай[\\s-]*роллер|хайроллер|hi[\\s-]*hi[\\s-]*roller|hi[\\s-]*roller'), 'high roller'],
    [rx('кормилец|мини[\\s-]*лоу[\\s-]*бой'), 'mini low boy a128'],
    [rx('лоу[\\s-]*бой|лоубой'), 'low boy'],
    [rx('комбо[\\s-]*стенд'), 'combo stand'],
    [rx('мега[\\s-]*бум|мегабум|megaboom'), 'mega boom'],
    [rx('мини[\\s-]*бум|минибум|miniboom'), 'boom mini max'],
    [rx('флопар[а-я]*|флопп?[иыаеу]?|flopy|флоп'), 'floppy'],
    [rx('каттер[а-я]*|катер[а-я]*|cuter[s]?'), 'cutter'],
    [rx('флаж[ое]?к[а-я]*|флаг[а-я]*'), 'flag'],
    [rx('скрим[а-я]*|сетк[а-я]*'), 'scrim'],
    [rx('кукис|кук[аи]|cookies?'), 'cucoloris'],
    [rx('синефол[а-я]*'), 'cinefoil'],
    [rx('сенд[\\s-]*б[эе]г[а-я]*|сэнд[\\s-]*б[эе]г[а-я]*|сэндбэг[а-я]*|sandbags?'), 'sand bag'],
    [rx('апутур[аы]?|эпьючер|apututre'), 'aputure'],
    [rx('эс[\\s-]*1200[\\s-]*икс|es[\\s-]*1000[\\s-]*c|es[\\s-]*1200[\\s-]*x'), 'cs15'],
    [rx('нова[\\s-]*п[\\s-]*600[\\s-]*[сc]|p[\\s-]*600[\\s-]*c'), 'nova p600c'],
    [rx('нова[\\s-]*п[\\s-]*300[\\s-]*[сc]|p[\\s-]*300[\\s-]*c'), 'nova p300c'],
    [rx('амаран'), 'amaran'],
    [rx('ф[\\s-]*22[\\s-]*[сc]|ф[\\s-]*22'), 'f22c'],
    [rx('ф[\\s-]*21[\\s-]*[сc]|ф[\\s-]*21'), 'f21c'],
    [rx('мт[\\s-]*про|mt[\\s-]*pro'), 'mc pro'],
    [rx('сидиус[\\s-]*уан|сидиус|sidius[\\s-]*one'), 'sidus one'],
    [rx('шторм'), 'storm'],
    [rx('инфинибар'), 'infinibar'],
    [rx('арри'), 'arri'],
    [rx('вортекс'), 'vortex'],
    [rx('кремсоу?рс|кримсоу?рс'), 'creamsource'],
    [rx('нанолайт|нанлайт|нанлюкс'), 'nanlite nanlux'],
    [rx('эвок|ивок'), 'evoke'],
    [rx('дайно'), 'dyno'],
    [rx('паво[\\s-]*тьюб'), 'pavotube'],
    [rx('паво[\\s-]*слим'), 'pavoslim'],
    [rx('дедолайт|дедик[а-я]*|дедо'), 'dedolight'],
    [rx('кино[\\s-]*фло|кинофло'), 'kinoflo'],
    [rx('лайт[\\s-]*мат|лайтмат'), 'litemat'],
    [rx('лайт[\\s-]*дом|лайтдом'), 'light dome'],
    [rx('джокер[\\s-]*баг|джокер'), 'joker bug'],
    [rx('френел[а-я]*|frenel'), 'fresnel'],
    [rx('спотлайт|профильн[а-я]*\\s+оптик[а-я]*'), 'spotlight'],
    [rx('соты|растр'), 'eggcrate соты'],
    [rx('шторк[а-я]*'), 'barndoor шторки'],
    [rx('хми|хмай'), 'hmi'],
    [rx('диммер'), 'dimmer'],
    [rx('сплиттер'), 'splitter'],
    [rx('фрост[\\s-]*рам[а-я]*'), 'фростовая рама'],
    [rx('каппа|капа|кабел[а-я]*[\\s-]*канал[а-я]*'), 'cable cross капа'],
    [rx('спансет[а-я]*'), 'spanset'],
    [rx('чекел[а-я]*|шакл[а-я]*'), 'чекель'],
    [rx('матрас[а-я]*'), 'матрас pipe'],
    [rx('пауэркон'), 'powercon'],
    [rx('сокапекс'), 'socapex'],
    [rx('стингер[а-я]*|stingers?|кабел[а-я]*'), 'удлинитель schuko'],
    [rx('крыс[а-я]*'), 'переходник male cee female schuko'],
    [rx('раздвойк[а-я]*|тройник[а-я]*'), 'двойник тройник'],
    [rx('колодк[а-я]*'), 'колодка'],
    [rx('шуко|shuko'), 'schuko'],
    [rx('эпп?л[\\s-]*бокс[а-я]*|эплбокс[а-я]*|apple[\\s-]*box(?:es)?'), 'apple box'],
    [rx('мателини|mattehellini|карделлини|cardellini|mafer'), 'mathelini clamp'],
    [rx('офсет|ofset|apoffset'), 'offset'],
    [rx('вайс[\\s-]*грип|вайсгрип'), 'vise grip'],
    [rx('каплер[а-я]*'), 'coupler'],
    [rx('гобо[\\s-]*хед[а-я]*|гобохед[а-я]*|gh'), 'grip head'],
    [rx('экстеншн[а-я]*|extentsion|ext'), 'extension'],
    [rx('грин[\\s-]*бол[а-я]*|гринбол[а-я]*'), 'greenball'],
    [rx('саунд[\\s-]*бланкет[а-я]*'), 'soundblanket'],
    [rx('маглайнер[а-я]*|mlainer|magliner'), 'тележка трёхэтажная'],
    [rx('телег[а-я]*|тележк[а-я]*'), 'тележка'],
    [rx('хейзер[а-я]*|хейз|hazer|haze'), 'tourhazer дыммашина'],
    [rx('дайк|дым[\\s-]*машин[а-я]*|фог[\\s-]*машин[а-я]*|фог|fog'), 'дыммашина'],
    [rx('ветродуй[а-я]*|windmachine'), 'ветродуй'],
    [rx('ультра[\\s-]*баунс[а-я]*|ультрабаунс|ub'), 'ultra bounce'],
    [rx('фристайл'), 'freestyle'],
    [rx('[вb][\\s-]*250[xх]?'), 'штатив b250x'],
    [rx('[вb][\\s-]*200'), 'штатив b200'],
    [rx('[вb][\\s-]*150'), 'штатив b150'],
    [rx('[аa][\\s-]*100'), 'штатив a100'],
    [rx('[аa][\\s-]*120'), 'штатив a120'],
    [rx('[аa][\\s-]*122'), 'штатив a122'],
    [rx('[аa][\\s-]*128'), 'штатив a128']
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
    'v', 'в', 'k', 'к', 'ot', 'от', 'po', 'по', 'bez', 'без', 'for', 'with', 'and', 'to', 'of', 'the', 'a', 'nabor', 'komplekt', 'kanala', 'kanalov', 'kanal', 'stoyka', 'shtativ'
  ]);

  const STOP_SECTION_REGEX = new RegExp(
    '^\\s*(?:ставки|з\\/?п|зарплата|персонал|технический\\s+транспорт|логистика|расходы\\s+дополнительно|итого\\s+оборудование|итого\\s+свет|итого\\s+грип|итого\\s+по\\s+смете|общая\\s+сумма|всего\\s+позиций)' + W_END,
    'i'
  );

  const SKIP_LINE_REGEX = new RegExp(
    '^(?:итого|всего|сумма|скидка|персонал|логистика|дополнительно|наименование|позиция|прибор|оборудование|цена|ставка|смен[аы]?|кол-во|количество|ед\\.?\\s*изм|примечание|комментарий|смета\\s+на|райдер\\s+на|дата:|total|subtotal|discount|item|description|qty|rate|price|department|owner|notes|vendor|packed|camera|electric|grip|sound|lighting|№|#|--+|==+)' + W_END +
    '|' + W_START + '(?:гаффер|кей[\\s-]*грип|осветител[а-я]*|погрузк[а-я]*|разгрузк[а-я]*|переработк[а-я]*|текущий\\s+обед|суточные|такси|рации|километраж|мкад|ттк|светобаза|генератор|дизель|получил\\s+от|отдал|ип\\s*\\d*%?|смена\\s+\\d+\\s*ч)' + W_END,
    'i'
  );

  function cleanNoteBrackets(str) {
    return String(str || '').replace(/\(([^)]+)\)/g, (full, inner) => {
      if (/\b(\d+\s*[xх*×]\s*\d+|\d+\s*(w|вт|kw|квт|a|а|v|в|m|м|cm|см|mm|мм)|bowens|v-mount|gold|dmx|5pin|3pin|253|251|216|250|full|half|1\/2|1\/4|1\/8|grid|silk|ub|sw|дабл|сингл|double|single|кормилец|[ba]\d{2,4}[a-zа-я]?)\b/i.test(inner)) {
        return ' ' + inner + ' ';
      }
      return ' ';
    });
  }

  function stripTrailingModifiers(str) {
    return String(str || '')
      .replace(/\s+(?:без|с|со)\s+(?:сот[а-я]*|штор[а-я]*|софтбокс[а-я]*|френел[а-я]*|линз[а-я]*|рефлектор[а-я]*|гобохед[а-я]*|экстеншн[а-я]*|зарядк[а-я]*|кейс[а-я]*|балласт[а-я]*|аккумулятор[а-я]*|ультрабаунс[а-я]*|синефол[а-я]*|текстил[а-я]*).*$/i, '')
      .trim();
  }

  function toLatinIndex(str) {
    let s = cleanNoteBrackets(str).toLowerCase().trim();
    s = s.replace(/(?:^|[\s,.;:()\/\-–—])(16|32|63|125|250|400)\s*[aа]?\s*[\/\\-]\s*(220|380)\s*[vв]?(?=$|[\s,.;:()\/\-–—])/gi, ' $1a $2v ');
    s = s.replace(/\b25\s+[bв]\s+250\s*[wвт]\b/gi, '25b 250w');
    SYNONYM_RULES.forEach(([regex, replacement]) => {
      s = s.replace(regex, ' ' + replacement + ' ');
    });
    s = s.replace(/(\d+)\s*["'”′’]?\s*[xх*×]\s*(\d+)\s*["'”′’]?/gi, '$1x$2');
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)\s*(м|m|см|cm|мм|mm|а|a|в|v|вт|w|квт|kw|кг|kg|ft)(?![a-zа-яё])/gi, (_, n1, n2, unit) => {
      const uMap = { 'м': 'm', 'см': 'cm', 'мм': 'mm', 'а': 'a', 'в': 'v', 'вт': 'w', 'квт': 'kw', 'кг': 'kg' };
      const uNorm = uMap[unit.toLowerCase()] || unit.toLowerCase();
      return `${n1.replace(',', '.')}${uNorm} ${n2.replace(',', '.')}${uNorm}`;
    });
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*(м|m|см|cm|мм|mm|а|a|в|v|вт|w|квт|kw|кг|kg|ft)(?![a-zа-яё])/gi, (_, num, unit) => {
      const uMap = { 'м': 'm', 'см': 'cm', 'мм': 'mm', 'а': 'a', 'в': 'v', 'вт': 'w', 'квт': 'kw', 'кг': 'kg' };
      const uNorm = uMap[unit.toLowerCase()] || unit.toLowerCase();
      return `${num.replace(',', '.')}${uNorm}`;
    });
    s = s.replace(/(^|\s)х(\d{1,3})\b/gi, '$1x$2');
    s = s.replace(/[а-яё]/g, (ch) => TRANSLIT_MAP[ch] || ch);
    s = s.replace(/\b([a-z]{1,2})[\s-]+(\d{1,4}[a-z]?)\b/g, '$1$2');
    s = s.replace(/\b(vortex|dyno|forza|evoke|pavotube|pavoslim|infinibar|amaran|storm|nova|titan|helios|hyperion|arri|arrimax|arrisun)\s+(\d{1,4}[a-z]?)\b/gi, '$1$2');
    return s.replace(/[-_/\\.,()"'«»′”’+]+/g, ' ').replace(/\s+/g, ' ').trim();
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

        if (STOP_SECTION_REGEX.test(nonEmpty[0].str)) break;
        if (headerRowIdx === -1 && nonEmpty.length === 1) continue;

        let cleanName = '';
        let qty = 1;

        if (nameColIdx !== -1) {
          cleanName = String(row[nameColIdx] ?? '').trim();
          if (!cleanName || cleanName.length < 2) continue;
          if (STOP_SECTION_REGEX.test(cleanName)) break;
          if (SKIP_LINE_REGEX.test(cleanName)) continue;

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
          if (STOP_SECTION_REGEX.test(joined)) break;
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

      if (STOP_SECTION_REGEX.test(line)) break;
      line = line.replace(/^(?:[•●▪*-]\s+|\d{1,3}[.)]\s+)/, '').trim();
      if (!line || STOP_SECTION_REGEX.test(line)) break;
      if (SKIP_LINE_REGEX.test(line)) continue;
      if (/:$/.test(line) && !/[\-–—]\s*\d+\s*(?:шт)?\s*:$/i.test(line)) continue;

      let qty = 1;
      let cleanName = line;

      if (line.includes('|') || line.includes('\t')) {
        const parts = line.split(/\||\t/).map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          if (/^\d{1,3}\.?$/.test(parts[0]) && parts.length >= 2) {
            parts.shift();
          }
          if (parts[0] && STOP_SECTION_REGEX.test(parts[0])) break;

          const textCandidates = parts.filter(
            (p) => /[a-zа-яё]/i.test(p) && !SKIP_LINE_REGEX.test(p) && !unitNoiseRegex.test(p)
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
          } else {
            continue;
          }
        }
      } else {
        line = line
          .replace(/(?:[-–—|/]\s*)?\d+(?:[.,]\d+)?\s*(?:смен[аы]?|см\.?|shifts?)\b.*$/i, '')
          .replace(/(?:[-–—|/]\s*)?\d[\d\s]*\s*(?:руб\.?|₽|р\.|rub|usd|\$|€)\b.*$/i, '')
          .trim();

        const prefixMatch = line.match(
          /^(?:\((\d{1,3})\)|(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|к-т)?\s*[xх*×-]\s*|(\d{1,3})\s*(?:шт\.?|pcs\.?|ед\.?|к-т)?\s+)(?=[a-zа-яё]{2,})(.+)$/i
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
      if (!cleanName || cleanName.length < 2 || SKIP_LINE_REGEX.test(cleanName)) continue;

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

    const isAccessoryItem = /^--/.test(itemRawNorm);
    const queryAsksAccessory = /\b(softboks|soty|shtorki|optika|linza|koltso|adapter|fresnel|spotlight|eggcrate|barndoor)\b/.test(queryLat);
    const accMult = (isAccessoryItem && !queryAsksAccessory) ? 0.15 : 1.0;

    if (queryLat === itemLat || queryRawNorm === itemRawNorm) return 1.0 * accMult;

    const qTokens = queryLat.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    const iTokens = itemLat.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    if (!qTokens.length || !iTokens.length) return 0;

    const qWords = qTokens.filter((t) => /[a-z]{2,}/.test(t));
    if (qWords.length > 0 && !qWords.some((qt) => iTokens.some((it) => it === qt || (qt.length >= 4 && it.startsWith(qt)) || (it.length >= 4 && qt.startsWith(it))))) {
      return 0.1;
    }

    const conflictPairs = [
      ['kolodka', 'udlinitel'],
      ['flag', 'cutter'],
      ['flag', 'floppy'],
      ['cutter', 'floppy'],
      ['tourhazer', 'jem']
    ];
    for (const [a, b] of conflictPairs) {
      if ((qTokens.includes(a) && iTokens.includes(b)) || (qTokens.includes(b) && iTokens.includes(a))) {
        return 0.1;
      }
    }

    if (qTokens.some((t) => ['flag', 'cutter', 'scrim', 'floppy'].includes(t))) {
      if (!qTokens.includes('telezhka') && iTokens.includes('telezhka')) return 0.1;
      if (!qTokens.includes('clamp') && !qTokens.includes('kreplenie') && (iTokens.includes('clamp') || iTokens.includes('kreplenie'))) return 0.1;
    }

    const hasSmallInchDim = qTokens.some((t) => {
      const m = t.match(/^(\d+)x(\d+)$/);
      return m && (parseInt(m[1], 10) >= 18 || parseInt(m[2], 10) >= 18);
    });
    const isFrameTextileItem = iTokens.includes('tekstil') || iTokens.includes('textile');
    if (qTokens.includes('scrim') && hasSmallInchDim && isFrameTextileItem) {
      return 0.12;
    }

    const qAmps = qTokens.filter((t) => /^(16|32|63|125|250|400)a$/.test(t));
    const iAmps = iTokens.filter((t) => /^(16|32|63|125|250|400)a$/.test(t));
    if (qAmps.length > 0 && iAmps.length > 0 && !qAmps.some((a) => iAmps.includes(a))) {
      return 0.12;
    }
    const qVolts = qTokens.filter((t) => /^(220|380)v$/.test(t));
    const iVolts = iTokens.filter((t) => /^(220|380)v$/.test(t));
    if (qVolts.length > 0 && iVolts.length > 0 && !qVolts.some((v) => iVolts.includes(v))) {
      return 0.12;
    }

    const anchorStandCodes = ['b200', 'b150', 'b250x', 'a100', 'a120', 'a122', 'a128'];
    for (const code of anchorStandCodes) {
      if (qTokens.includes(code) && iTokens.includes(code)) {
        return 0.92 * accMult;
      }
    }

    if (qTokens.length === 1 && /\d/.test(qTokens[0])) {
      const code = qTokens[0];
      if (iTokens.includes(code)) {
        return 0.92 * accMult;
      }
      if (iTokens.some((it) => it.endsWith(code) || it.startsWith(code))) {
        return 0.85 * accMult;
      }
    }

    if (queryLat.length >= 4 && itemLat.includes(queryLat)) {
      const lengthRatio = Math.min(1, queryLat.length / itemLat.length);
      return (0.85 + lengthRatio * 0.13) * accMult;
    }

    let matchedWeight = 0;
    let totalWeight = 0;

    const isGripTextileQuery = qTokens.some((t) => ['cutter', 'flag', 'scrim', 'cucoloris', 'floppy'].includes(t));

    for (const qt of qTokens) {
      const isMeter = /^\d+(?:\.\d+)?m$/.test(qt);
      const isDim = /^\d+x\d+$/.test(qt);
      const isKg = /^\d+(?:\.\d+)?kg$/.test(qt);
      const hasDigit = /\d/.test(qt);
      const weight = (isMeter || (isDim && isGripTextileQuery)) ? 0.25 : (isKg ? 0.6 : (hasDigit ? 2.2 : 1.0));
      totalWeight += weight;

      const exactHit = iTokens.some((it) => it === qt);
      if (exactHit) {
        matchedWeight += weight;
        continue;
      }

      const modelSubHit = hasDigit && !isMeter && !isDim && iTokens.some((it) => it.endsWith(qt) || it.startsWith(qt));
      if (modelSubHit) {
        matchedWeight += weight * 0.92;
        continue;
      }

      const partialHit = iTokens.some(
        (it) => (qt.length >= 4 && it.startsWith(qt)) || (it.length >= 4 && qt.startsWith(it))
      );
      if (partialHit) {
        matchedWeight += weight * 0.8;
      }
    }

    const recall = totalWeight > 0 ? matchedWeight / totalWeight : 0;
    const precision = qTokens.filter((qt) => iTokens.some((it) => it === qt || it.includes(qt))).length / iTokens.length;
    let score = (recall * 0.9 + precision * 0.1) * accMult;

    if (qTokens.includes('high') && qTokens.includes('roller') && iTokens.includes('frame') && !qTokens.includes('frame')) {
      score *= 0.72;
    }

    return score;
  }

  function matchEstimateWithCatalog(parsedLines, catalog) {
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
      const beforePlus = entry.queryName.includes('+') ? entry.queryName.split('+')[0].trim() : entry.queryName;
      const primaryQuery = stripTrailingModifiers(beforePlus) || beforePlus;
      const qLat = toLatinIndex(primaryQuery || entry.queryName);
      const qRawNorm = String(primaryQuery || entry.queryName).toLowerCase().replace(/ё/g, 'е').trim();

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
