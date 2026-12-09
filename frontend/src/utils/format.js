export const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount || 0);
export const shortDate = (date, options = { month: 'short', day: 'numeric' }) => date ? new Intl.DateTimeFormat('en-US', options).format(new Date(date)) : '—';
export const relative = (date) => {
  if (!date) return 'Not scheduled';
  const seconds = Math.round((new Date(date) - Date.now()) / 1000);
  const abs = Math.abs(seconds); const units = [['day', 86400], ['hour', 3600], ['minute', 60]];
  const [unit, size] = units.find(([, size]) => abs >= size) || ['minute', 60];
  const value = Math.max(1, Math.round(abs / size));
  return seconds < 0 ? `${value} ${unit}${value === 1 ? '' : 's'} ago` : `in ${value} ${unit}${value === 1 ? '' : 's'}`;
};
export const initials = (name = '') => name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();
export const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
