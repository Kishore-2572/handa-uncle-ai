import { useState } from 'react';
import { ParsedReceipt, SavedReceipt } from '../types';

interface ParseResult {
  data: (ParsedReceipt & { imageFilename: string }) | null;
  error: string | null;
  loading: boolean;
}

export function useParseReceipt() {
  const [state, setState] = useState<ParseResult>({
    data: null,
    error: null,
    loading: false,
  });

  async function uploadAndParse(file: File) {
    setState({ data: null, error: null, loading: true });

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/parse-receipt', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        setState({
          data: null,
          error: err.error || 'Failed to parse receipt',
          loading: false,
        });
        return;
      }

      const data = await res.json();
      setState({ data, error: null, loading: false });
    } catch (err) {
      setState({
        data: null,
        error: err instanceof Error ? err.message : 'Network error',
        loading: false,
      });
    }
  }

  function reset() {
    setState({ data: null, error: null, loading: false });
  }

  return { ...state, uploadAndParse, reset };
}

export function useSaveReceipt() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<SavedReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(receipt: {
    merchant: string | null;
    date: string | null;
    items: { name: string; amount: number }[];
    subtotal: number | null;
    tax: number | null;
    total: number | null;
    imageFilename: string;
  }) {
    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receipt),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error || 'Failed to save');
        setSaving(false);
        return;
      }

      const data = await res.json();
      setSaved(data);
      setSaving(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
      setSaving(false);
    }
  }

  function resetSave() {
    setSaved(null);
    setError(null);
  }

  return { saving, saved, error, save, resetSave };
}

export function useFetchReceipts() {
  const [receipts, setReceipts] = useState<SavedReceipt[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchAll() {
    setLoading(true);
    try {
      const res = await fetch('/api/receipts');
      const data = await res.json();
      setReceipts(data.receipts || []);
    } catch {
      setReceipts([]);
    } finally {
      setLoading(false);
    }
  }

  return { receipts, loading, fetchAll };
}
