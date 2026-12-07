import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc, collection, doc, increment, onSnapshot, query, Query, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from './firebase';
import { useAuth } from './auth';
import { isLow, ITEMS, needOf } from './constants';
import { monthStart, todayStr } from './format';
import {
  Attendance, AttStatus, DayClose, Expense, MenuItem, Mode, Person, Sale, Site, StaffReq, StockLine, StockMap, StockReq, Vendor,
} from './types';

interface Derived {
  mode: Record<Mode, number>;
  salesTotal: number;
  siteSales: (id: string) => { cash: number; upi: number; card: number; total: number };
  salaries: number;
  rentTotal: number;
  expRows: { name: string; amount: number }[];
  expTotal: number;
  net: number;
  todayAll: number;
  count: (siteId: string) => number;
  shortBy: (site: Site) => number;
  shortSites: Site[];
  lowTotal: number;
}

export interface DataState {
  ready: boolean;
  sites: Site[]; people: Person[]; sales: Sale[]; expenses: Expense[]; stock: StockMap;
  stockReqs: StockReq[]; staffReqs: StaffReq[]; vendors: Vendor[]; menu: MenuItem[];
  attendance: Attendance[]; dayCloses: DayClose[];
  d: Derived;
  siteOf: (id: string) => Site | undefined;
  // site manager actions
  addSale: (siteId: string, mode: Mode, amount: number) => Promise<void>;
  closeDay: (siteId: string) => Promise<void>;
  addSiteExpense: (e: { siteId: string; category: string; amount: number; paidBy: string; note: string; photoUri?: string }) => Promise<void>;
  setAttendance: (p: Person, status: AttStatus) => Promise<void>;
  requestStock: (siteId: string, lines: StockLine[]) => Promise<void>;
  receiveStock: (r: StockReq) => Promise<void>;
  requestStaff: (siteId: string, role: string, count: number) => Promise<void>;
  setStockCount: (siteId: string, itemId: string, qty: number) => Promise<void>;
  // admin actions
  approveStock: (r: StockReq) => Promise<void>;
  approveStaff: (r: StaffReq) => Promise<void>;
  movePerson: (p: Person, toSiteId: string) => Promise<void>;
  swapPeople: (a: Person, b: Person) => Promise<void>;
  addPerson: (p: { name: string; role: string; siteId: string; pay: number; phone: string }) => Promise<void>;
  setPay: (p: Person, pay: number) => Promise<void>;
  setRent: (s: Site, rent: number) => Promise<void>;
  addSite: (s: { name: string; type: string; rent: number; need: number; size: number }) => Promise<void>;
  addOtherExpense: (e: { kind: 'utility' | 'other'; category: string; amount: number; note: string }) => Promise<void>;
  payVendor: (v: Vendor, amount: number) => Promise<void>;
  placeOrder: (v: Vendor) => Promise<void>;
  addVendor: (v: { name: string; supplies: string; every: string; terms: string }) => Promise<void>;
  saveMenuItem: (m: MenuItem) => Promise<void>;
}

const Ctx = createContext<DataState>(null as unknown as DataState);
export const useData = () => useContext(Ctx);

function watch<T>(q: Query, set: (v: T[]) => void): () => void {
  return onSnapshot(q, (s) => set(s.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T)), (e) => console.warn('Firestore:', e.message));
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [ready, setReady] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [salesRaw, setSalesRaw] = useState<Sale[]>([]);
  const [expRaw, setExpRaw] = useState<Expense[]>([]);
  const [stock, setStock] = useState<StockMap>({});
  const [stockReqs, setStockReqs] = useState<StockReq[]>([]);
  const [staffReqs, setStaffReqs] = useState<StaffReq[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [attRaw, setAttRaw] = useState<Attendance[]>([]);
  const [closeRaw, setCloseRaw] = useState<DayClose[]>([]);

  const uid = profile?.uid;
  const role = profile?.role;
  const mySite = profile?.siteId;

  useEffect(() => {
    if (!uid || !role) {
      setSites([]); setPeople([]); setSalesRaw([]); setExpRaw([]); setStock({}); setStockReqs([]); setStaffReqs([]);
      setVendors([]); setMenu([]); setAttRaw([]); setCloseRaw([]); setReady(false);
      return;
    }
    const subs: (() => void)[] = [];
    const isAdmin = role === 'admin';
    const col = (n: string) => collection(db, n);
    const own = (n: string) => query(col(n), where('siteId', '==', mySite ?? '__none__'));

    subs.push(watch<MenuItem>(col('menu'), setMenu));
    if (isAdmin) {
      subs.push(watch<Site>(col('sites'), (v) => { setSites(v); setReady(true); }));
      subs.push(watch<Person>(col('people'), setPeople));
      subs.push(watch<Sale>(query(col('sales'), where('date', '>=', monthStart())), setSalesRaw));
      subs.push(watch<Expense>(query(col('expenses'), where('date', '>=', monthStart())), setExpRaw));
      subs.push(onSnapshot(col('stock'), (s) => {
        const m: StockMap = {}; s.docs.forEach((d) => { m[d.id] = (d.data().items ?? {}) as Record<string, number>; }); setStock(m);
      }));
      subs.push(watch<StockReq>(col('stockRequests'), setStockReqs));
      subs.push(watch<StaffReq>(col('staffRequests'), setStaffReqs));
      subs.push(watch<Vendor>(col('vendors'), setVendors));
      subs.push(watch<Attendance>(query(col('attendance'), where('date', '==', todayStr())), setAttRaw));
      subs.push(watch<DayClose>(query(col('dayCloses'), where('date', '==', todayStr())), setCloseRaw));
    } else if (mySite) {
      subs.push(onSnapshot(doc(db, 'sites', mySite), (s) => {
        setSites(s.exists() ? [{ id: s.id, ...(s.data() as Omit<Site, 'id'>) }] : []); setReady(true);
      }));
      subs.push(watch<Person>(own('people'), setPeople));
      subs.push(watch<Sale>(own('sales'), setSalesRaw));
      subs.push(watch<Expense>(own('expenses'), setExpRaw));
      subs.push(onSnapshot(doc(db, 'stock', mySite), (s) => setStock({ [mySite]: (s.data()?.items ?? {}) as Record<string, number> })));
      subs.push(watch<StockReq>(own('stockRequests'), setStockReqs));
      subs.push(watch<StaffReq>(own('staffRequests'), setStaffReqs));
      subs.push(watch<Attendance>(own('attendance'), setAttRaw));
      subs.push(watch<DayClose>(own('dayCloses'), setCloseRaw));
    } else {
      setReady(true);
    }
    return () => subs.forEach((u) => u());
  }, [uid, role, mySite]);

  const ms = monthStart();
  const today = todayStr();
  const sales = useMemo(() => salesRaw.filter((s) => s.date >= ms), [salesRaw, ms]);
  const expenses = useMemo(() => expRaw.filter((e) => e.date >= ms), [expRaw, ms]);
  const attendance = useMemo(() => attRaw.filter((a) => a.date === today), [attRaw, today]);
  const dayCloses = useMemo(() => closeRaw.filter((c) => c.date === today), [closeRaw, today]);

  const d = useMemo<Derived>(() => {
    const mode: Record<Mode, number> = { cash: 0, upi: 0, card: 0 };
    sales.forEach((s) => { mode[s.mode] += s.amount; });
    const salesTotal = mode.cash + mode.upi + mode.card;
    const siteSales = (id: string) => {
      const b = { cash: 0, upi: 0, card: 0, total: 0 };
      sales.forEach((s) => { if (s.siteId === id) { b[s.mode] += s.amount; b.total += s.amount; } });
      return b;
    };
    const salaries = people.reduce((a, p) => a + p.pay, 0);
    const rentTotal = sites.reduce((a, s) => a + s.rent, 0);
    const sumKind = (k: Expense['kind']) => expenses.filter((e) => e.kind === k).reduce((a, e) => a + e.amount, 0);
    const expRows = [
      { name: 'Vendors', amount: sumKind('vendor') },
      { name: 'Salaries', amount: salaries },
      { name: 'Rent', amount: rentTotal },
      { name: 'Gas and utilities', amount: sumKind('utility') },
      { name: 'Site expenses', amount: sumKind('site') },
      { name: 'Other', amount: sumKind('other') },
    ];
    const expTotal = expRows.reduce((a, r) => a + r.amount, 0);
    const todayAll = sales.filter((s) => s.date === today).reduce((a, s) => a + s.amount, 0);
    const count = (siteId: string) => people.filter((p) => p.siteId === siteId).length;
    const shortBy = (site: Site) => Math.max(0, site.need - count(site.id));
    const shortSites = sites.filter((s) => shortBy(s) > 0);
    let lowTotal = 0;
    sites.forEach((s) => ITEMS.forEach((it) => { if (isLow(stock[s.id]?.[it.id] ?? 0, needOf(s, it))) lowTotal++; }));
    return { mode, salesTotal, siteSales, salaries, rentTotal, expRows, expTotal, net: salesTotal - expTotal, todayAll, count, shortBy, shortSites, lowTotal };
  }, [sales, expenses, people, sites, stock, today]);

  const siteOf = (id: string) => sites.find((s) => s.id === id);
  const now = () => Date.now();
  const by = uid ?? '';

  const uploadBill = async (uri: string) => {
    const blob = await (await fetch(uri)).blob();
    const r = ref(storage, `bills/${mySite ?? 'admin'}/${now()}.jpg`);
    await uploadBytes(r, blob);
    return getDownloadURL(r);
  };

  const value: DataState = {
    ready, sites, people, sales, expenses, stock, stockReqs, staffReqs, vendors, menu, attendance, dayCloses, d, siteOf,

    addSale: async (siteId, mode, amount) => {
      await addDoc(collection(db, 'sales'), { siteId, mode, amount, date: todayStr(), createdAt: now(), by });
    },
    closeDay: async (siteId) => {
      const bs = d.siteSales(siteId);
      const todays = sales.filter((s) => s.siteId === siteId && s.date === todayStr());
      const total = todays.reduce((a, s) => a + s.amount, 0);
      const cash = todays.filter((s) => s.mode === 'cash').reduce((a, s) => a + s.amount, 0);
      void bs;
      await setDoc(doc(db, 'dayCloses', `${siteId}_${todayStr()}`), { siteId, date: todayStr(), total, cash, closedAt: now(), by });
    },
    addSiteExpense: async ({ siteId, category, amount, paidBy, note, photoUri }) => {
      let photoUrl: string | undefined;
      if (photoUri) { try { photoUrl = await uploadBill(photoUri); } catch (e) { console.warn('Bill upload failed', e); } }
      await addDoc(collection(db, 'expenses'), { siteId, kind: 'site', category, amount, paidBy, note, ...(photoUrl ? { photoUrl } : {}), date: todayStr(), createdAt: now(), by });
    },
    setAttendance: async (p, status) => {
      await setDoc(doc(db, 'attendance', `${todayStr()}_${p.id}`), { personId: p.id, siteId: p.siteId, date: todayStr(), status, by });
    },
    requestStock: async (siteId, lines) => {
      await addDoc(collection(db, 'stockRequests'), { siteId, lines, status: 'pending', createdAt: now(), by });
    },
    receiveStock: async (r) => {
      const b = writeBatch(db);
      b.update(doc(db, 'stockRequests', r.id), { status: 'received' });
      const upd: Record<string, unknown> = {};
      r.lines.forEach((l) => { upd[`items.${l.id}`] = increment(l.qty); });
      b.update(doc(db, 'stock', r.siteId), upd);
      await b.commit();
    },
    requestStaff: async (siteId, role2, count) => {
      await addDoc(collection(db, 'staffRequests'), { siteId, role: role2, count, status: 'pending', createdAt: now(), by });
    },
    setStockCount: async (siteId, itemId, qty) => {
      await setDoc(doc(db, 'stock', siteId), { items: { [itemId]: Math.max(0, qty) } }, { merge: true });
    },

    approveStock: async (r) => { await updateDoc(doc(db, 'stockRequests', r.id), { status: 'ordered' }); },
    approveStaff: async (r) => {
      const b = writeBatch(db);
      b.update(doc(db, 'staffRequests', r.id), { status: 'approved' });
      b.update(doc(db, 'sites', r.siteId), { need: increment(r.count) });
      await b.commit();
    },
    movePerson: async (p, toSiteId) => {
      const month = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      const hist = [{ siteId: toSiteId, from: month, to: 'now' }, ...p.hist.map((h, i) => (i === 0 ? { ...h, to: month } : h))];
      await updateDoc(doc(db, 'people', p.id), { siteId: toSiteId, hist });
    },
    swapPeople: async (a, b2) => {
      const month = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      const hist = (p: Person, to: string) => [{ siteId: to, from: month, to: 'now' }, ...p.hist.map((h, i) => (i === 0 ? { ...h, to: month } : h))];
      const batch = writeBatch(db);
      batch.update(doc(db, 'people', a.id), { siteId: b2.siteId, hist: hist(a, b2.siteId) });
      batch.update(doc(db, 'people', b2.id), { siteId: a.siteId, hist: hist(b2, a.siteId) });
      await batch.commit();
    },
    addPerson: async (p) => {
      const month = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      await addDoc(collection(db, 'people'), { name: p.name, role: p.role, siteId: p.siteId, pay: p.pay, phone: p.phone, joined: month, hist: [{ siteId: p.siteId, from: month, to: 'now' }] });
    },
    setPay: async (p, pay) => { await updateDoc(doc(db, 'people', p.id), { pay: Math.max(0, pay) }); },
    setRent: async (s, rent) => { await updateDoc(doc(db, 'sites', s.id), { rent: Math.max(0, rent) }); },
    addSite: async (s) => {
      const r = await addDoc(collection(db, 'sites'), s);
      await setDoc(doc(db, 'stock', r.id), { items: Object.fromEntries(ITEMS.map((i) => [i.id, 0])) });
    },
    addOtherExpense: async (e) => {
      await addDoc(collection(db, 'expenses'), { kind: e.kind, category: e.category, amount: e.amount, paidBy: 'Admin', note: e.note, date: todayStr(), createdAt: now(), by });
    },
    payVendor: async (v, amount) => {
      const b = writeBatch(db);
      b.update(doc(db, 'vendors', v.id), { due: increment(-amount) });
      b.set(doc(collection(db, 'expenses')), { kind: 'vendor', category: v.name, amount, paidBy: 'Admin', vendorId: v.id, date: todayStr(), createdAt: now(), by });
      await b.commit();
    },
    placeOrder: async (v) => {
      await updateDoc(doc(db, 'vendors', v.id), { orderedAt: now() });
    },
    addVendor: async (v) => {
      await addDoc(collection(db, 'vendors'), { name: v.name, supplies: v.supplies, every: v.every, cat: /daily/i.test(v.every) ? 'Daily' : /week/i.test(v.every) ? 'Weekly' : 'Other', next: 'To be set', due: 0, terms: v.terms, items: [], recent: [] });
    },
    saveMenuItem: async (m) => { await setDoc(doc(db, 'menu', m.id), { name: m.name, slot: m.slot, price: m.price, on: m.on }); },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
