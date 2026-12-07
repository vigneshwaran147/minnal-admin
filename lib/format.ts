export const fmt = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const fmtL = (n: number) => '₹' + (n / 100000).toFixed(2) + 'L';
export const fmtK = (n: number) => (n === 0 ? '₹0' : n >= 100000 ? fmtL(n) : '₹' + (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'K');

const p2 = (n: number) => String(n).padStart(2, '0');
export const dateStr = (d: Date = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const todayStr = () => dateStr();
export const monthStart = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-01`; };
export const monthLabel = () => new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const dayLabel = () => new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const timeOf = (ms: number) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
export const num = (v: string) => parseInt(String(v).replace(/[^0-9]/g, ''), 10) || 0;
