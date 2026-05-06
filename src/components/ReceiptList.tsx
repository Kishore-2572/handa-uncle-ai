import { useEffect } from 'react';
import { useFetchReceipts } from '../hooks/useReceiptApi';

interface Props {
  onNewUpload: () => void;
}

export function ReceiptList({ onNewUpload }: Props) {
  const { receipts, loading, fetchAll } = useFetchReceipts();

  useEffect(() => {
    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="receipt-list" data-testid="receipt-list">
      <div className="list-header">
        <h2>Saved Receipts</h2>
        <button
          onClick={onNewUpload}
          className="btn btn-primary"
          data-testid="new-upload-btn"
        >
          Upload New Receipt
        </button>
      </div>

      {loading && <p>Loading receipts...</p>}

      {!loading && receipts.length === 0 && (
        <div className="empty-state" data-testid="empty-state">
          <p>No saved receipts yet.</p>
          <p>Upload a receipt to get started.</p>
        </div>
      )}

      {receipts.length > 0 && (
        <div className="receipt-cards">
          {receipts.map((r) => (
            <div
              key={r.id}
              className="receipt-card"
              data-testid={`receipt-card-${r.id}`}
            >
              <div className="card-thumbnail">
                <img
                  src={`/api/uploads/${r.imageFilename}`}
                  alt={`Receipt from ${r.merchant || 'unknown'}`}
                />
              </div>
              <div className="card-details">
                <h3>{r.merchant || 'Unknown Merchant'}</h3>
                <p className="card-date">{r.date || 'No date'}</p>
                <p className="card-total">
                  {r.total !== null ? `$${r.total.toFixed(2)}` : 'No total'}
                </p>
                <p className="card-items">
                  {r.items.length} item{r.items.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
