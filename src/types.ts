export interface LineItem {
  name: string;
  amount: number;
}

export interface ParsedReceipt {
  merchant: string | null;
  date: string | null;
  items: LineItem[];
  subtotal: number | null;
  tax: number | null;
  total: number | null;
}

export interface SavedReceipt extends ParsedReceipt {
  id: string;
  imageFilename: string;
  createdAt: string;
  updatedAt: string;
}
