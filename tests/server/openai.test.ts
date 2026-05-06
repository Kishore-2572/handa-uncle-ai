import { describe, it, expect } from 'vitest';
import { validateParsedReceipt, extractJson } from '../../server/services/openai';

describe('extractJson', () => {
  it('parses valid JSON directly', () => {
    const input = '{"merchant":"Store","total":10.99}';
    const result = extractJson(input);
    expect(result).toEqual({ merchant: 'Store', total: 10.99 });
  });

  it('extracts JSON from markdown code fences', () => {
    const input = '```json\n{"merchant":"Store","total":10.99}\n```';
    const result = extractJson(input);
    expect(result).toEqual({ merchant: 'Store', total: 10.99 });
  });

  it('extracts JSON object from surrounding text', () => {
    const input = 'Here is the data: {"merchant":"Store","total":10.99} end';
    const result = extractJson(input);
    expect(result).toEqual({ merchant: 'Store', total: 10.99 });
  });

  it('throws on completely invalid input', () => {
    expect(() => extractJson('not json at all')).toThrow();
  });
});

describe('validateParsedReceipt', () => {
  it('validates a complete receipt', () => {
    const input = {
      merchant: 'Target',
      date: '2024-01-15',
      items: [
        { name: 'Milk', amount: 3.99 },
        { name: 'Bread', amount: 2.49 },
      ],
      subtotal: 6.48,
      tax: 0.52,
      total: 7.0,
    };

    const result = validateParsedReceipt(input);
    expect(result.merchant).toBe('Target');
    expect(result.date).toBe('2024-01-15');
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(7.0);
  });

  it('handles null fields gracefully', () => {
    const input = {
      merchant: null,
      date: null,
      items: [],
      subtotal: null,
      tax: null,
      total: null,
    };

    const result = validateParsedReceipt(input);
    expect(result.merchant).toBeNull();
    expect(result.date).toBeNull();
    expect(result.items).toEqual([]);
    expect(result.total).toBeNull();
  });

  it('filters out invalid items', () => {
    const input = {
      merchant: 'Store',
      date: '2024-01-15',
      items: [
        { name: 'Valid', amount: 1.0 },
        { bad: 'data' },
        null,
        { name: 'Also Valid', amount: 2.0 },
      ],
      total: 3.0,
    };

    const result = validateParsedReceipt(input);
    expect(result.items).toHaveLength(2);
    expect(result.items[0].name).toBe('Valid');
    expect(result.items[1].name).toBe('Also Valid');
  });

  it('converts non-number amounts to 0', () => {
    const input = {
      merchant: 'Store',
      items: [{ name: 'Item', amount: 'not a number' }],
    };

    const result = validateParsedReceipt(input);
    expect(result.items[0].amount).toBe(0);
  });

  it('throws on non-object input', () => {
    expect(() => validateParsedReceipt('string')).toThrow();
    expect(() => validateParsedReceipt(null)).toThrow();
    expect(() => validateParsedReceipt(42)).toThrow();
  });

  it('handles missing items array', () => {
    const input = { merchant: 'Store', total: 5.0 };
    const result = validateParsedReceipt(input);
    expect(result.items).toEqual([]);
  });
});
