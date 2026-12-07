export type Role = 'admin' | 'site';
export type Mode = 'cash' | 'upi' | 'card';

export interface Profile { uid: string; name: string; role: Role; siteId?: string }
export interface Site { id: string; name: string; type: string; size: number; rent: number; need: number }
export interface HistEntry { siteId: string; from: string; to: string }
export interface Person { id: string; name: string; role: string; siteId: string; pay: number; joined: string; phone?: string; hist: HistEntry[] }
export interface Sale { id: string; siteId: string; mode: Mode; amount: number; date: string; createdAt: number }
export interface Expense { id: string; siteId?: string; kind: 'site' | 'vendor' | 'utility' | 'other'; category: string; amount: number; paidBy: string; note?: string; photoUrl?: string; date: string; createdAt: number }
export interface StockLine { id: string; item: string; qty: number; unit: string }
export interface StockReq { id: string; siteId: string; lines: StockLine[]; status: 'pending' | 'ordered' | 'received'; createdAt: number }
export interface StaffReq { id: string; siteId: string; role: string; count: number; status: 'pending' | 'approved'; createdAt: number }
export interface VendorItem { name: string; qty: string }
export interface Vendor { id: string; name: string; supplies: string; every: string; cat: string; next: string; due: number; terms: string; items: VendorItem[]; recent: string[]; orderedAt?: number }
export interface MenuItem { id: string; name: string; slot: string; price: number; on: boolean }
export type AttStatus = 'Present' | 'Absent' | 'Leave';
export interface Attendance { id: string; personId: string; siteId: string; date: string; status: AttStatus }
export interface DayClose { id: string; siteId: string; date: string; total: number; cash: number }
export type StockMap = Record<string, Record<string, number>>;
