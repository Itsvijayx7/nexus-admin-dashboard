/**
 * RFC-4180 compliant CSV serialization and browser download helper.
 */

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  // Mitigate spreadsheet formula injection when opened in Excel
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function generateCsvContent(rows, columns) {
  if (!Array.isArray(rows) || !Array.isArray(columns) || columns.length === 0) {
    return '';
  }

  const headerLine = columns.map((col) => escapeCsvCell(col.label)).join(',');
  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const raw =
          typeof col.accessor === 'function' ? col.accessor(row) : row[col.key];
        return escapeCsvCell(raw);
      })
      .join(',')
  );

  return [headerLine, ...dataLines].join('\r\n');
}

export function downloadCsv(filename, rows, columns) {
  const csv = generateCsvContent(rows, columns);
  if (!csv) return false;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
