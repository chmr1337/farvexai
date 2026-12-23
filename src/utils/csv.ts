// CSV cells for the admin dashboard and the demo: quoted, with a leading quote against spreadsheet formulas.

export function sanitizeCsvCell(str: unknown): string {
  let val = typeof str === 'string' ? str : String(str || '');
  if (/^[=+\-@\t\r]/.test(val)) {
    val = "'" + val;
  }
  return '"' + val.replace(/"/g, '""') + '"';
}
