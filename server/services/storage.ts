import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { SavedReceipt, SaveReceiptRequest } from '../types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const RECEIPTS_FILE = path.join(DATA_DIR, 'receipts.json');

export function initStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(RECEIPTS_FILE)) {
    fs.writeFileSync(RECEIPTS_FILE, JSON.stringify([], null, 2));
  }
}

function readReceipts(): SavedReceipt[] {
  try {
    const data = fs.readFileSync(RECEIPTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeReceipts(receipts: SavedReceipt[]): void {
  fs.writeFileSync(RECEIPTS_FILE, JSON.stringify(receipts, null, 2));
}

export function saveReceipt(request: SaveReceiptRequest): SavedReceipt {
  const receipts = readReceipts();
  const now = new Date().toISOString();

  const saved: SavedReceipt = {
    id: uuidv4(),
    merchant: request.merchant,
    date: request.date,
    items: request.items,
    subtotal: request.subtotal,
    tax: request.tax,
    total: request.total,
    imageFilename: request.imageFilename,
    createdAt: now,
    updatedAt: now,
  };

  receipts.push(saved);
  writeReceipts(receipts);
  return saved;
}

export function getReceipts(): SavedReceipt[] {
  return readReceipts();
}

export function getReceiptById(id: string): SavedReceipt | undefined {
  const receipts = readReceipts();
  return receipts.find((r) => r.id === id);
}
