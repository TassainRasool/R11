import AsyncStorage from '@react-native-async-storage/async-storage';
import {Bill, BusinessInfo} from '../types';

const BILLS_KEY = 'billgen_bills';
const SETTINGS_KEY = 'billgen_settings';

export async function loadBills(): Promise<Bill[]> {
  try {
    const data = await AsyncStorage.getItem(BILLS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveBills(bills: Bill[]): Promise<void> {
  await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(bills));
}

export async function loadSettings(): Promise<BusinessInfo | null> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function saveSettings(settings: BusinessInfo): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function generateInvoiceNumber(bills: Bill[]): string {
  const nums = bills.map(b => {
    const m = b.invoiceNumber?.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  });
  const max = nums.length ? Math.max(...nums) : 0;
  return `INV-${String(max + 1).padStart(4, '0')}`;
}

export function calcSubtotal(items: {amount: number}[]) {
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}

export function calcTotalQty(items: {qty: number}[]) {
  return items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

export function calcCgst(subtotal: number, percent: number) {
  return subtotal * (Number(percent) || 0) / 100;
}

export function calcSgst(subtotal: number, percent: number) {
  return subtotal * (Number(percent) || 0) / 100;
}

export function calcGrandTotal(
  subtotal: number,
  cgstPercent: number,
  sgstPercent: number,
  freightCharges: number,
) {
  return subtotal + calcCgst(subtotal, cgstPercent) + calcSgst(subtotal, sgstPercent) + (Number(freightCharges) || 0);
}
