import { useState, useEffect } from 'react';
import { ParsedReceipt, LineItem } from '../types';
import { LineItemEditor } from './LineItemEditor';

interface Props {
  data: ParsedReceipt & { imageFilename: string };
  onSave: (receipt: ParsedReceipt & { imageFilename: string }) => void;
  onRetry: () => void;
  onNewUpload: () => void;
  saving: boolean;
  saved: boolean;
  saveError: string | null;
}

export function ReceiptResults({
  data,
  onSave,
  onRetry,
  onNewUpload,
  saving,
  saved,
  saveError,
}: Props) {
  const [merchant, setMerchant] = useState(data.merchant ?? '');
  const [date, setDate] = useState(data.date ?? '');
  const [items, setItems] = useState<LineItem[]>(data.items);
  const [subtotal, setSubtotal] = useState(data.subtotal?.toString() ?? '');
  const [tax, setTax] = useState(data.tax?.toString() ?? '');
  const [total, setTotal] = useState(data.total?.toString() ?? '');

  useEffect(() => {
    setMerchant(data.merchant ?? '');
    setDate(data.date ?? '');
    setItems(data.items);
    setSubtotal(data.subtotal?.toString() ?? '');
    setTax(data.tax?.toString() ?? '');
    setTotal(data.total?.toString() ?? '');
  }, [data]);

  const hasPartialData =
    !data.merchant || !data.date || data.items.length === 0 || data.total === null;

  const handleItemChange = (
    index: number,
    field: 'name' | 'amount',
    value: string
  ) => {
    const updated = [...items];
    if (field === 'name') {
      updated[index] = { ...updated[index], name: value };
    } else {
      updated[index] = { ...updated[index], amount: parseFloat(value) || 0 };
    }
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleAddItem = () => {
    setItems([...items, { name: '', amount: 0 }]);
  };

  const handleSave = () => {
    onSave({
      merchant: merchant || null,
      date: date || null,
      items,
      subtotal: subtotal ? parseFloat(subtotal) : null,
      tax: tax ? parseFloat(tax) : null,
      total: total ? parseFloat(total) : null,
      imageFilename: data.imageFilename,
    });
  };

  if (saved) {
    return (
      <div className="save-success" data-testid="save-success">
        <div className="success-icon">✓</div>
        <h2>Receipt Saved</h2>
        <p>Your corrected receipt has been saved successfully.</p>
        <div className="success-actions">
          <button
            onClick={onNewUpload}
            className="btn btn-primary"
            data-testid="upload-another-btn"
          >
            Upload Another Receipt
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="results-container" data-testid="receipt-results">
      {hasPartialData && (
        <div className="banner banner-warning" data-testid="partial-data-banner">
          Some fields could not be extracted. Please fill in the missing data.
        </div>
      )}

      {saveError && (
        <div className="banner banner-error" data-testid="save-error-banner">
          {saveError}
        </div>
      )}

      <div className="results-layout">
        {/* Receipt image */}
        <div className="results-image">
          <h3>Original Receipt</h3>
          <img
            src={`/api/uploads/${data.imageFilename}`}
            alt="Uploaded receipt"
            className="receipt-image"
            data-testid="receipt-image"
          />
        </div>

        {/* Editable fields */}
        <div className="results-fields">
          <h3>Extracted Data — Review & Correct</h3>

          <div className="field-group">
            <label htmlFor="merchant">Merchant</label>
            <input
              id="merchant"
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Merchant name"
              className="input highlight"
              data-testid="field-merchant"
            />
          </div>

          <div className="field-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input highlight"
              data-testid="field-date"
            />
          </div>

          <div className="field-group">
            <div className="field-header">
              <label>Line Items</label>
              <button
                onClick={handleAddItem}
                className="btn btn-small"
                data-testid="add-item-btn"
              >
                + Add Item
              </button>
            </div>
            {items.length === 0 && (
              <p className="empty-hint">No items extracted. Add items manually.</p>
            )}
            {items.map((item, i) => (
              <LineItemEditor
                key={i}
                item={item}
                index={i}
                onChange={handleItemChange}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>

          <div className="summary-fields">
            <div className="field-group field-inline">
              <label htmlFor="subtotal">Subtotal</label>
              <input
                id="subtotal"
                type="number"
                value={subtotal}
                onChange={(e) => setSubtotal(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="input highlight"
                data-testid="field-subtotal"
              />
            </div>
            <div className="field-group field-inline">
              <label htmlFor="tax">Tax</label>
              <input
                id="tax"
                type="number"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="input highlight"
                data-testid="field-tax"
              />
            </div>
            <div className="field-group field-inline">
              <label htmlFor="total">Total</label>
              <input
                id="total"
                type="number"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="input highlight total-field"
                data-testid="field-total"
              />
            </div>
          </div>

          <div className="results-actions">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary"
              data-testid="save-btn"
            >
              {saving ? 'Saving...' : 'Save Receipt'}
            </button>
            <button
              onClick={onRetry}
              className="btn btn-secondary"
              data-testid="retry-btn"
            >
              Re-parse
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
