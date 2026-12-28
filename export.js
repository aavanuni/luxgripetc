function formatShortDate() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  return `${dd}.${mm}.${yy}`;
}

window.exportToPdf = function (cart, calcData) {
  if (typeof pdfMake === 'undefined') {
    alert('Библиотека PDF ещё не загрузилась. Обновите страницу.');
    return;
  }

  const { shifts, discount, subtotal, total } = calcData;
  const dateStr = new Date().toLocaleDateString('ru-RU');
  const fileDate = formatShortDate();

  const tableBody = [
    [
      { text: '№', style: 'tableHeader', alignment: 'center' },
      { text: 'Наименование оборудования', style: 'tableHeader' },
      { text: 'Цена/смена', style: 'tableHeader', alignment: 'right' },
      { text: 'Кол-во', style: 'tableHeader', alignment: 'center' },
      { text: 'Смен', style: 'tableHeader', alignment: 'center' },
      { text: 'Сумма', style: 'tableHeader', alignment: 'right' }
    ]
  ];

  const groups = new Map();
  cart.forEach((entry) => {
    const cat = entry.item.category || 'Прочее оборудование';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(entry);
  });

  let idx = 1;
  groups.forEach((entries, categoryName) => {
    tableBody.push([
      {
        text: categoryName,
        colSpan: 6,
        bold: true,
        fontSize: 9,
        fillColor: '#e2e8f0',
        color: '#0f172a',
        marginTop: 2,
        marginBottom: 2
      },
      {}, {}, {}, {}, {}
    ]);

    entries.forEach(({ item, qty }) => {
      const lineSum = Math.round(item.price * qty * shifts);
      tableBody.push([
        { text: String(idx++), alignment: 'center' },
        { text: item.name },
        { text: `${item.price.toLocaleString('ru-RU')} ₽`, alignment: 'right' },
        { text: String(qty), alignment: 'center' },
        { text: String(shifts), alignment: 'center' },
        { text: `${lineSum.toLocaleString('ru-RU')} ₽`, alignment: 'right' }
      ]);
    });
  });

  const summaryRows = [
    {
      text: `Сумма без скидки: ${Math.round(subtotal).toLocaleString('ru-RU')} ₽`,
      alignment: 'right',
      marginTop: 12,
      fontSize: 10,
      color: '#475569'
    }
  ];

  if (discount > 0) {
    summaryRows.push({
      text: `Скидка (${discount}%): −${Math.round(subtotal - total).toLocaleString('ru-RU')} ₽`,
      alignment: 'right',
      marginTop: 4,
      fontSize: 10,
      color: '#dc2626'
    });
  }

  summaryRows.push({
    text: `ИТОГО К ОПЛАТЕ: ${Math.round(total).toLocaleString('ru-RU')} ₽`,
    alignment: 'right',
    marginTop: 8,
    fontSize: 13,
    bold: true
  });

  const docDefinition = {
    pageSize: 'A4',
    content: [
      { text: 'Смета светотехнического оборудования', style: 'header' },
      { text: `Дата формирования: ${dateStr}  |  Количество смен: ${shifts}`, style: 'subheader' },
      {
        table: {
          headerRows: 1,
          widths: [24, '*', 68, 42, 38, 74],
          body: tableBody
        },
        layout: {
          fillColor: (rowIndex) => (rowIndex === 0 ? '#1e293b' : null),
          hLineColor: () => '#cbd5e1',
          vLineColor: () => '#cbd5e1'
        }
      },
      ...summaryRows
    ],
    styles: {
      header: { fontSize: 16, bold: true, marginBottom: 4 },
      subheader: { fontSize: 10, color: '#64748b', marginBottom: 14 },
      tableHeader: { bold: true, fontSize: 9, color: '#ffffff' }
    },
    defaultStyle: { fontSize: 9, color: '#0f172a' }
  };

  pdfMake.createPdf(docDefinition).download(`g&e_${fileDate}.pdf`);
};

window.exportToExcel = function (cart, calcData) {
  const { shifts, discount, subtotal, total } = calcData;
  const fileDate = formatShortDate();
  const discountRate = discount / 100;

  const rows = [
    ['№', 'Наименование оборудования', 'Цена за\nсмену, ₽', 'Кол-во,\nшт.', 'Смен', 'Сумма без\nскидки, ₽', 'Скидка,\n%', 'Итого со\nскидкой, ₽']
  ];

  const groups = new Map();
  cart.forEach((entry) => {
    const cat = entry.item.category || 'Прочее оборудование';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(entry);
  });

  const merges = [];
  let idx = 1;

  groups.forEach((entries, categoryName) => {
    const rowIndex = rows.length;
    rows.push(['', categoryName.toUpperCase(), '', '', '', '', '', '']);
    merges.push({ s: { r: rowIndex, c: 1 }, e: { r: rowIndex, c: 7 } });

    entries.forEach(({ item, qty }) => {
      const excelRowNum = rows.length + 1;
      const sumNoDisc = Math.round(item.price * qty * shifts);
      const sumWithDisc = Math.round(sumNoDisc * (1 - discountRate));

      rows.push([
        idx++,
        item.name,
        item.price,
        qty,
        shifts,
        { t: 'n', f: `C${excelRowNum}*D${excelRowNum}*E${excelRowNum}`, v: sumNoDisc, z: '#,##0' },
        { t: 'n', v: discountRate, z: '0%' },
        { t: 'n', f: `F${excelRowNum}*(1-G${excelRowNum})`, v: sumWithDisc, z: '#,##0' }
      ]);
    });
  });

  const lastDataRow = rows.length;
  rows.push([]);
  rows.push([
    '',
    'ИТОГО ПО СМЕТЕ:',
    '',
    '',
    '',
    { t: 'n', f: `SUM(F2:F${lastDataRow})`, v: Math.round(subtotal), z: '#,##0' },
    { t: 'n', v: discountRate, z: '0%' },
    { t: 'n', f: `SUM(H2:H${lastDataRow})`, v: Math.round(total), z: '#,##0' }
  ]);

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!merges'] = merges;
  ws['!rows'] = [{ hpt: 28 }];
  ws['!cols'] = [
    { wch: 4 },
    { wch: 44 },
    { wch: 11 },
    { wch: 8 },
    { wch: 7 },
    { wch: 13 },
    { wch: 9 },
    { wch: 13 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Смета');
  XLSX.writeFile(wb, `g&e_${fileDate}.xlsx`);
};
