import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  initStorage,
  saveReceipt,
  getReceipts,
  getReceiptById,
} from '../../server/services/storage';

const DATA_DIR = path.join(process.cwd(), 'data');
const RECEIPTS_FILE = path.join(DATA_DIR, 'receipts.json');

describe('storage service', () => {
  let originalData: string | null = null;

  beforeEach(() => {
    // Back up existing data
    if (fs.existsSync(RECEIPTS_FILE)) {
      originalData = fs.readFileSync(RECEIPTS_FILE, 'utf-8');
    }
    // Reset to empty
    initStorage();
    fs.writeFileSync(RECEIPTS_FILE, JSON.stringify([]));
  });

  afterEach(() => {
    // Restore original data
    if (originalData !== null) {
      fs.writeFileSync(RECEIPTS_FILE, originalData);
    } else if (fs.existsSync(RECEIPTS_FILE)) {
      fs.writeFileSync(RECEIPTS_FILE, JSON.stringify([]));
    }
  });

  it('initStorage creates data directory and receipts file', () => {
    expect(fs.existsSync(DATA_DIR)).toBe(true);
    expect(fs.existsSync(RECEIPTS_FILE)).toBe(true);
  });

  it('getReceipts returns empty array when no receipts', () => {
    const receipts = getReceipts();
    expect(receipts).toEqual([]);
  });

  it('saveReceipt creates a receipt with UUID and timestamps', () => {
    const saved = saveReceipt({
      merchant: 'Test Store',
      date: '2024-01-15',
      items: [{ name: 'Item 1', amount: 5.99 }],
      subtotal: 5.99,
      tax: 0.48,
      total: 6.47,
      imageFilename: 'test.jpg',
    });

    expect(saved.id).toBeDefined();
    expect(saved.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
    expect(saved.merchant).toBe('Test Store');
    expect(saved.createdAt).toBeDefined();
    expect(saved.updatedAt).toBeDefined();
  });

  it('getReceipts returns all saved receipts', () => {
    saveReceipt({
      merchant: 'Store A',
      date: '2024-01-15',
      items: [],
      subtotal: null,
      tax: null,
      total: 10.0,
      imageFilename: 'a.jpg',
    });

    saveReceipt({
      merchant: 'Store B',
      date: '2024-01-16',
      items: [],
      subtotal: null,
      tax: null,
      total: 20.0,
      imageFilename: 'b.jpg',
    });

    const receipts = getReceipts();
    expect(receipts).toHaveLength(2);
    expect(receipts[0].merchant).toBe('Store A');
    expect(receipts[1].merchant).toBe('Store B');
  });

  it('getReceiptById finds the correct receipt', () => {
    const saved = saveReceipt({
      merchant: 'Find Me',
      date: '2024-01-15',
      items: [{ name: 'X', amount: 1.0 }],
      subtotal: null,
      tax: null,
      total: 1.0,
      imageFilename: 'find.jpg',
    });

    const found = getReceiptById(saved.id);
    expect(found).toBeDefined();
    expect(found!.merchant).toBe('Find Me');
  });

  it('getReceiptById returns undefined for unknown id', () => {
    const found = getReceiptById('nonexistent-id');
    expect(found).toBeUndefined();
  });
});
