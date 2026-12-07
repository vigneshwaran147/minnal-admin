// Loads demo data into Firestore. Usage: node scripts/seed.js
// Needs serviceAccountKey.json (Firebase console > Project settings > Service accounts > Generate new private key)
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(require('../serviceAccountKey.json')) });
const db = admin.firestore();
const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const ms = (n) => Date.now() - n * 86400000;

const sites = [
  { id: 'ramapuram', name: 'RA Puram IT Park', type: 'IT firm', size: 1.5, rent: 18000, need: 6 },
  { id: 'stjoseph', name: "St Joseph's School", type: 'School', size: 1.0, rent: 9000, need: 4 },
  { id: 'cit', name: 'City Engineering College', type: 'College', size: 1.2, rent: 12000, need: 5 },
];
const names = ['Ravi', 'Meena', 'Karthik', 'Lakshmi', 'Suresh', 'Divya', 'Murugan', 'Priya', 'Arun', 'Kavitha', 'Selvam', 'Anitha', 'Babu', 'Geetha', 'Vimal'];
const roles = ['Cook', 'Server', 'Helper', 'Cashier', 'Cleaner'];
const counts = { ramapuram: 5, stjoseph: 4, cit: 5 };

(async () => {
  const batch = db.batch();
  sites.forEach(({ id, ...s }) => batch.set(db.doc(`sites/${id}`), s));
  let n = 0;
  for (const s of sites) for (let i = 0; i < counts[s.id]; i++, n++) {
    batch.set(db.doc(`people/p${n}`), { name: names[n], role: roles[i % 5], siteId: s.id, pay: 12000 + (i % 5) * 1500, joined: day(200 - n * 7), phone: '', hist: [] });
  }
  const stockOf = (f) => ({ rice: 50 * f, dal: 18 * f, oil: 12 * f, coffee: 7 * f, veg: 55 * f, samosa: 190 * f, puff: 60 * f, biscuit: 90 * f, chips: 140 * f, juice: 50 * f });
  sites.forEach((s) => batch.set(db.doc(`stock/${s.id}`), { items: Object.fromEntries(Object.entries(stockOf(s.size)).map(([k, v]) => [k, Math.round(v)])) }));
  const vendors = [
    { name: 'Sri Murugan Provisions', supplies: 'Rice, dal, oil', every: 'Weekly', cat: 'Groceries', next: 'Mon', due: 24000, terms: 'Pay in 7 days', items: [{ name: 'Rice', qty: '100 kg' }, { name: 'Dal', qty: '30 kg' }], recent: ['Last order 3 days ago'] },
    { name: 'Fresh Farm Vegetables', supplies: 'Vegetables', every: 'Daily', cat: 'Fresh', next: 'Tomorrow', due: 6500, terms: 'Weekly settlement', items: [{ name: 'Mixed vegetables', qty: '60 kg' }], recent: [] },
    { name: 'Hot Bakes', supplies: 'Samosa, puff, biscuits', every: 'Alternate days', cat: 'Snacks', next: 'Wed', due: 9800, terms: 'Pay in 3 days', items: [{ name: 'Samosa', qty: '200 pcs' }, { name: 'Veg puff', qty: '120 pcs' }], recent: [] },
    { name: 'Cool Sip Distributors', supplies: 'Juice, soft drinks', every: 'Weekly', cat: 'Drinks', next: 'Fri', due: 0, terms: 'Cash on delivery', items: [{ name: 'Juice bottles', qty: '120' }], recent: [] },
  ];
  vendors.forEach((v, i) => batch.set(db.doc(`vendors/v${i}`), v));
  const menu = [['Tea', 'Morning', 10], ['Coffee', 'Morning', 15], ['Idli (2)', 'Morning', 30], ['Meals', 'Lunch', 70], ['Lemon rice', 'Lunch', 50], ['Samosa', 'Snacks', 15], ['Veg puff', 'Snacks', 20], ['Juice', 'Drinks', 30]];
  menu.forEach(([name, slot, price], i) => batch.set(db.doc(`menu/m${i}`), { name, slot, price, on: true }));
  for (let d = 0; d < 12; d++) for (const s of sites) for (const [mode, base] of [['cash', 5000], ['upi', 7000], ['card', 2000]]) {
    batch.set(db.doc(`sales/seed_${d}_${s.id}_${mode}`), { siteId: s.id, mode, amount: Math.round(base * s.size * (0.8 + ((d * 7 + s.size * 3) % 5) / 10)), date: day(d), createdAt: ms(d) });
  }
  batch.set(db.doc('expenses/seed_util'), { kind: 'utility', category: 'Electricity', amount: 8200, paidBy: 'UPI', date: day(3), createdAt: ms(3) });
  await batch.commit();
  console.log('Demo data loaded: 3 canteens, 14 staff, 4 vendors, 12 days of sales.');
})().catch((e) => { console.error(e); process.exit(1); });
