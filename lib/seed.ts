import { Attendance, DayClose, Expense, MenuItem, Person, Sale, Site, StaffReq, StockMap, StockReq, Vendor } from './types';

export interface DB {
  sites: Site[]; people: Person[]; sales: Sale[]; expenses: Expense[]; stock: StockMap;
  stockReqs: StockReq[]; staffReqs: StaffReq[]; vendors: Vendor[]; menu: MenuItem[];
  attendance: Attendance[]; dayCloses: DayClose[];
}

const pad = (n: number) => String(n).padStart(2, '0');
const dayStr = (back: number) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export function makeSeed(): DB {
  const t = Date.now();
  const sites: Site[] = [
    { id: 'ramapuram', name: 'RA Puram IT Park', type: 'IT firm', size: 1.5, rent: 18000, need: 6 },
    { id: 'stjoseph', name: "St Joseph's School", type: 'School', size: 1.0, rent: 9000, need: 5 },
    { id: 'cit', name: 'City Engineering College', type: 'College', size: 1.2, rent: 12000, need: 5 },
  ];
  const names = ['Ravi', 'Meena', 'Karthik', 'Lakshmi', 'Suresh', 'Divya', 'Murugan', 'Priya', 'Arun', 'Kavitha', 'Selvam', 'Anitha', 'Babu', 'Geetha'];
  const roles = ['Cook', 'Server', 'Helper', 'Cashier', 'Cleaner'];
  const counts: Record<string, number> = { ramapuram: 5, stjoseph: 4, cit: 5 };
  const people: Person[] = [];
  let n = 0;
  sites.forEach((s) => { for (let i = 0; i < counts[s.id]; i++, n++) {
    people.push({ id: `p${n}`, name: names[n], role: roles[i % 5], siteId: s.id, pay: 12000 + (i % 5) * 1500, joined: 'Jan 2026', phone: `98400 0${1000 + n * 37}`, hist: [{ siteId: s.id, from: 'Jan 2026', to: 'now' }] });
  } });
  const stockOf = (f: number) => ({ rice: 50 * f, dal: 18 * f, oil: 12 * f, coffee: 7 * f, veg: 55 * f, samosa: 190 * f, puff: 60 * f, biscuit: 90 * f, chips: 140 * f, juice: 50 * f });
  const stock: StockMap = {};
  sites.forEach((s) => { stock[s.id] = Object.fromEntries(Object.entries(stockOf(s.size)).map(([k, v]) => [k, Math.round(v)])); });
  const vendors: Vendor[] = [
    { id: 'v0', name: 'Sri Murugan Provisions', supplies: 'Rice, dal, oil', every: 'Weekly', cat: 'Weekly', next: 'Mon', due: 24000, terms: 'Pay in 7 days', items: [{ name: 'Rice', qty: '100 kg' }, { name: 'Dal', qty: '30 kg' }, { name: 'Oil', qty: '40 L' }], recent: ['3 days ago · ₹21,500', '10 days ago · ₹22,800'] },
    { id: 'v1', name: 'Fresh Farm Vegetables', supplies: 'Vegetables', every: 'Daily', cat: 'Daily', next: 'Tomorrow', due: 6500, terms: 'Weekly settlement', items: [{ name: 'Mixed vegetables', qty: '60 kg' }], recent: ['Yesterday · ₹3,100'] },
    { id: 'v2', name: 'Hot Bakes', supplies: 'Samosa, puff, biscuits', every: 'Alternate days', cat: 'Other', next: 'Wed', due: 9800, terms: 'Pay in 3 days', items: [{ name: 'Samosa', qty: '200 pcs' }, { name: 'Veg puff', qty: '120 pcs' }], recent: ['2 days ago · ₹4,900'] },
    { id: 'v3', name: 'Cool Sip Distributors', supplies: 'Juice, soft drinks', every: 'Weekly', cat: 'Weekly', next: 'Fri', due: 0, terms: 'Cash on delivery', items: [{ name: 'Juice bottles', qty: '120' }], recent: ['5 days ago · ₹7,200'] },
  ];
  const menuRows: [string, string, number][] = [['Tea', 'Morning', 10], ['Coffee', 'Morning', 15], ['Idli (2)', 'Morning', 30], ['Meals', 'Lunch', 70], ['Lemon rice', 'Lunch', 50], ['Samosa', 'Snacks', 15], ['Veg puff', 'Snacks', 20], ['Juice', 'Drinks', 30]];
  const menu: MenuItem[] = menuRows.map(([name, slot, price], i) => ({ id: `m${i}`, name, slot, price, on: true }));
  const sales: Sale[] = [];
  for (let d = 1; d < 15; d++) sites.forEach((s) => ([['cash', 5000], ['upi', 7000], ['card', 2000]] as const).forEach(([mode, base]) => {
    sales.push({ id: `s${d}${s.id}${mode}`, siteId: s.id, mode, amount: Math.round(base * s.size * (0.8 + ((d * 7 + Math.round(s.size * 3)) % 5) / 10) / 10) * 10, date: dayStr(d), createdAt: t - d * 86400000 });
  }));
  sites.forEach((s) => ([['cash', 3200], ['upi', 4100]] as const).forEach(([mode, base]) => sales.push({ id: `st${s.id}${mode}`, siteId: s.id, mode, amount: Math.round(base * s.size / 10) * 10, date: dayStr(0), createdAt: t - 3600000 })));
  const expenses: Expense[] = [
    { id: 'e1', kind: 'vendor', category: 'Sri Murugan Provisions', amount: 21500, paidBy: 'Admin', date: dayStr(3), createdAt: t - 3 * 86400000 },
    { id: 'e2', kind: 'vendor', category: 'Hot Bakes', amount: 4900, paidBy: 'Admin', date: dayStr(2), createdAt: t - 2 * 86400000 },
    { id: 'e3', kind: 'utility', category: 'Electricity', amount: 8200, paidBy: 'Admin', date: dayStr(3), createdAt: t - 3 * 86400000 },
    { id: 'e4', kind: 'site', siteId: 'ramapuram', category: 'Gas', amount: 1850, paidBy: 'Cash', note: 'Cylinder', date: dayStr(1), createdAt: t - 86400000 },
    { id: 'e5', kind: 'site', siteId: 'stjoseph', category: 'Vegetables', amount: 640, paidBy: 'Cash', note: 'Market top-up', date: dayStr(1), createdAt: t - 86400000 },
  ];
  const stockReqs: StockReq[] = [{ id: 'sr1', siteId: 'cit', status: 'pending', createdAt: t - 7200000, lines: [{ id: 'rice', item: 'Raw rice', qty: 20, unit: 'kg' }, { id: 'juice', item: 'Juice bottles', qty: 40, unit: 'bottles' }] }];
  const staffReqs: StaffReq[] = [{ id: 'sf1', siteId: 'ramapuram', role: 'Helper', count: 1, status: 'pending', createdAt: t - 5400000 }];
  return { sites, people, sales, expenses, stock, stockReqs, staffReqs, vendors, menu, attendance: [], dayCloses: [] };
}
