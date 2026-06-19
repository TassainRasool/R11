export interface LineItem {
  id: string;
  sn: number;
  description: string;
  hsnCode: string;
  qty: number;
  unit?: string;
  listPrice: number;
  discountPercent: number;
  price: number;
  amount: number;
}

export interface BusinessInfo {
  businessName: string;
  gstin: string;
  address: string;
  email: string;
  phone: string;
  bankName: string;
  bankAccount: string;
  ifscCode: string;
  accountHolderName: string;
  defaultCGST: number;
  defaultSGST: number;
  defaultNotes: string;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  copyType: string;
  invoiceDate: string;
  invoiceTime: string;
  placeOfSupply: string;
  reverseCharge: 'Y' | 'N';
  status: 'draft' | 'pending' | 'paid';
  from: {
    businessName: string;
    gstin: string;
    address: string;
    bankName: string;
    bankAccount: string;
    ifscCode: string;
    accountHolderName: string;
  };
  to: {
    clientName: string;
    gstin: string;
    address: string;
  };
  items: LineItem[];
  cgstPercent: number;
  sgstPercent: number;
  freightCharges: number;
  notes: string;
  termsAndConditions: string[];
}
