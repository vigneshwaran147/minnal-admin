import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DB, makeSeed } from './seed';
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
  resetDemo: () => Promise<void>;
}

const Ctx = createContext<DataState>(null as unknown as DataState);
export const useData = () => useContext(Ctx);

const KEY = 'minnal-db-v1';
let seq = 0;
const nid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [db, setDb] = useState<DB | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).catch(() => null).then((v) => {
      let init: DB | null = null;
      if (v) { try { init = JSON.parse(v); } catch {} }
      setDb(init ?? makeSeed()); loaded.current = true;
    });
  }, []);
  useEffect(() => { if (db && loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(db)).catch(() => {}); }, [db]);

  const role = profile?.role;
  const mySite = profile?.siteId;
  const isAdmin = role === 'admin';
  const ready = !!db && !!profile;
  const mine = <T extends { siteId?: string }>(rows: T[] | undefined): T[] => (rows ?? []).filter((r) => isAdmin || (!!mySite && r.siteId === mySite));
  const ms = monthStart();
  const today = todayStr();

  const sites = useMemo(() => (db ? db.sites.filter((s) => isAdmin || s.id === mySite) : []), [db, isAdmin, mySite]);
  const people = useMemo(() => mine(db?.people), [db, isAdmin, mySite]);
  const sales = useMemo(() => mine(db?.sales).filter((s) => s.date >= ms), [db, isAdmin, mySite, ms]);
  const expenses = useMemo(() => mine(db?.expenses).filter((e) => e.date >= ms), [db, isAdmin, mySite, ms]);
  const stockReqs = useMemo(() => mine(db?.stockReqs), [db, isAdmin, mySite]);
  const staffReqs = useMemo(() => mine(db?.staffReqs), [db, isAdmin, mySite]);
  const attendance = useMemo(() => mine(db?.attendance).filter((a) => a.date === today), [db, isAdmin, mySite, today]);
  const dayCloses = useMemo(() => mine(db?.dayCloses).filter((c) => c.date === today), [db, isAdmin, mySite, today]);
  const stock = useMemo<StockMap>(() => {
    if (!db) return {};
    if (isAdmin) return db.stock;
    return mySite ? { [mySite]: db.stock[mySite] ?? {} } : {};
  }, [db, isAdmin, mySite]);
  const vendors = db?.vendors ?? [];
  const menu = db?.menu ?? [];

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
  const upd = (f: (d: DB) => DB) => setDb((cur) => (cur ? f(cur) : cur));
  const month = () => new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  const moved = (p: Person, to: string): Person => ({ ...p, siteId: to, hist: [{ siteId: to, from: month(), to: 'now' }, ...p.hist.map((h, i) => (i === 0 ? { ...h, to: month() } : h))] });

  const value: DataState = {
    ready, sites, people, sales, expenses, stock, stockReqs, staffReqs, vendors, menu, attendance, dayCloses, d, siteOf,

    addSale: async (siteId, mode, amount) => upd((x) => ({ ...x, sales: [...x.sales, { id: nid('s'), siteId, mode, amount, date: todayStr(), createdAt: Date.now() }] })),
    closeDay: async (siteId) => {
      const todays = sales.filter((s) => s.siteId === siteId && s.date === todayStr());
      const total = todays.reduce((a, s) => a + s.amount, 0);
      const cash = todays.filter((s) => s.mode === 'cash').reduce((a, s) => a + s.amount, 0);
      upd((x) => ({ ...x, dayCloses: [...x.dayCloses, { id: `${siteId}_${todayStr()}`, siteId, date: todayStr(), total, cash }] }));
    },
    addSiteExpense: async ({ siteId, category, amount, paidBy, note, photoUri }) =>
      upd((x) => ({ ...x, expenses: [...x.expenses, { id: nid('e'), siteId, kind: 'site', category, amount, paidBy, note, ...(photoUri ? { photoUrl: photoUri } : {}), date: todayStr(), createdAt: Date.now() }] })),
    setAttendance: async (p, status) => upd((x) => ({ ...x, attendance: [...x.attendance.filter((a) => !(a.personId === p.id && a.date === todayStr())), { id: `${todayStr()}_${p.id}`, personId: p.id, siteId: p.siteId, date: todayStr(), status }] })),
    requestStock: async (siteId, lines) => upd((x) => ({ ...x, stockReqs: [...x.stockReqs, { id: nid('sr'), siteId, lines, status: 'pending', createdAt: Date.now() }] })),
    receiveStock: async (r) => upd((x) => {
      const cur = { ...(x.stock[r.siteId] ?? {}) };
      r.lines.forEach((l) => { cur[l.id] = (cur[l.id] ?? 0) + l.qty; });
      return { ...x, stock: { ...x.stock, [r.siteId]: cur }, stockReqs: x.stockReqs.map((q) => (q.id === r.id ? { ...q, status: 'received' } : q)) };
    }),
    requestStaff: async (siteId, role2, count) => upd((x) => ({ ...x, staffReqs: [...x.staffReqs, { id: nid('sf'), siteId, role: role2, count, status: 'pending', createdAt: Date.now() }] })),
    setStockCount: async (siteId, itemId, qty) => upd((x) => ({ ...x, stock: { ...x.stock, [siteId]: { ...(x.stock[siteId] ?? {}), [itemId]: Math.max(0, qty) } } })),

    approveStock: async (r) => upd((x) => ({ ...x, stockReqs: x.stockReqs.map((q) => (q.id === r.id ? { ...q, status: 'ordered' } : q)) })),
    approveStaff: async (r) => upd((x) => ({ ...x, staffReqs: x.staffReqs.map((q) => (q.id === r.id ? { ...q, status: 'approved' } : q)), sites: x.sites.map((s) => (s.id === r.siteId ? { ...s, need: s.need + r.count } : s)) })),
    movePerson: async (p, to) => upd((x) => ({ ...x, people: x.people.map((q) => (q.id === p.id ? moved(q, to) : q)) })),
    swapPeople: async (a, b) => upd((x) => ({ ...x, people: x.people.map((q) => (q.id === a.id ? moved(q, b.siteId) : q.id === b.id ? moved(q, a.siteId) : q)) })),
    addPerson: async (p) => upd((x) => ({ ...x, people: [...x.people, { id: nid('p'), name: p.name, role: p.role, siteId: p.siteId, pay: p.pay, phone: p.phone, joined: month(), hist: [{ siteId: p.siteId, from: month(), to: 'now' }] }] })),
    setPay: async (p, pay) => upd((x) => ({ ...x, people: x.people.map((q) => (q.id === p.id ? { ...q, pay: Math.max(0, pay) } : q)) })),
    setRent: async (s, rent) => upd((x) => ({ ...x, sites: x.sites.map((q) => (q.id === s.id ? { ...q, rent: Math.max(0, rent) } : q)) })),
    addSite: async (s) => upd((x) => { const id = nid('site'); return { ...x, sites: [...x.sites, { id, ...s }], stock: { ...x.stock, [id]: Object.fromEntries(ITEMS.map((i) => [i.id, 0])) } }; }),
    addOtherExpense: async (e) => upd((x) => ({ ...x, expenses: [...x.expenses, { id: nid('e'), kind: e.kind, category: e.category, amount: e.amount, paidBy: 'Admin', note: e.note, date: todayStr(), createdAt: Date.now() }] })),
    payVendor: async (v, amount) => upd((x) => ({ ...x, vendors: x.vendors.map((q) => (q.id === v.id ? { ...q, due: q.due - amount } : q)), expenses: [...x.expenses, { id: nid('e'), kind: 'vendor', category: v.name, amount, paidBy: 'Admin', date: todayStr(), createdAt: Date.now() }] })),
    placeOrder: async (v) => upd((x) => ({ ...x, vendors: x.vendors.map((q) => (q.id === v.id ? { ...q, orderedAt: Date.now() } : q)) })),
    addVendor: async (v) => upd((x) => ({ ...x, vendors: [...x.vendors, { id: nid('v'), name: v.name, supplies: v.supplies, every: v.every, cat: /daily/i.test(v.every) ? 'Daily' : /week/i.test(v.every) ? 'Weekly' : 'Other', next: 'To be set', due: 0, terms: v.terms, items: [], recent: [] }] })),
    saveMenuItem: async (m) => upd((x) => ({ ...x, menu: x.menu.some((q) => q.id === m.id) ? x.menu.map((q) => (q.id === m.id ? m : q)) : [...x.menu, { ...m, id: m.id || nid('m') }] })),
    resetDemo: async () => setDb(makeSeed()),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
