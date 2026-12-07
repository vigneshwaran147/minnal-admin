import { Site } from './types';

export interface ItemDef { id: string; name: string; unit: string; cat: 'Groceries' | 'Snacks' | 'Drinks'; base: number }

// "base" is the weekly quantity a canteen of size 1.0 needs. Each canteen's need = base x its size.
export const ITEMS: ItemDef[] = [
  { id: 'rice', name: 'Raw rice', unit: 'kg', cat: 'Groceries', base: 60 },
  { id: 'dal', name: 'Toor dal', unit: 'kg', cat: 'Groceries', base: 20 },
  { id: 'oil', name: 'Cooking oil', unit: 'L', cat: 'Groceries', base: 30 },
  { id: 'coffee', name: 'Coffee powder', unit: 'kg', cat: 'Groceries', base: 8 },
  { id: 'veg', name: 'Vegetables', unit: 'kg', cat: 'Groceries', base: 60 },
  { id: 'samosa', name: 'Samosa', unit: 'pcs', cat: 'Snacks', base: 200 },
  { id: 'puff', name: 'Veg puff', unit: 'pcs', cat: 'Snacks', base: 120 },
  { id: 'biscuit', name: 'Biscuit packs', unit: 'packs', cat: 'Snacks', base: 100 },
  { id: 'chips', name: 'Chips packets', unit: 'packs', cat: 'Snacks', base: 150 },
  { id: 'juice', name: 'Juice bottles', unit: 'bottles', cat: 'Drinks', base: 120 },
];

export const CATS = ['All', 'Groceries', 'Snacks', 'Drinks'] as const;
export const STAFF_ROLES = ['Cook', 'Server', 'Helper', 'Cashier', 'Cleaner'];
export const SITE_TYPES = ['IT firm', 'School', 'College'];
export const SPEND_CATS = ['Gas', 'Vegetables', 'Repair', 'Other'];
export const MODE_LABEL = { cash: 'Cash', upi: 'UPI', card: 'Card' } as const;

export const needOf = (site: Pick<Site, 'size'>, item: ItemDef) => Math.max(1, Math.round(item.base * site.size));
export const stepOf = (need: number) => (need >= 100 ? 10 : need >= 20 ? 5 : 1);
export const isLow = (have: number, need: number) => have < need * 0.8;
