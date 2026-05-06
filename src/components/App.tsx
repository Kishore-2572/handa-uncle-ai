import { useState } from 'react';
import { ParsedReceipt } from '../types';
import { useParseReceipt, useSaveReceipt } from '../hooks/useReceiptApi';
import { ReceiptUpload } from './ReceiptUpload';
import { ReceiptResults } from './ReceiptResults';
import { ReceiptList } from './ReceiptList';
import { LoadingSpinner } from './LoadingSpinner';

type View = 'upload' | 'results' | 'list' | 'manual';

export function App() {
  const [view, setView] = useState<View>('upload');
  const [file, setFile] = useState<File | null>(null);
  const parser = useParseReceipt();
  const saver = useSaveReceipt();

  const handleUpload = async (selectedFile: File) => {
    setFile(selectedFile);
    await parser.uploadAndParse(selectedFile);
  };

  // Transition to results once data arrives
  const showResults = parser.data && !parser.loading;
  const showError = parser.error && !parser.loading;

  const handleRetry = () => {
    if (file) {
      saver.resetSave();
      parser.uploadAndParse(file);
    }
  };

  const handleNewUpload = () => {
    setView('upload');
    setFile(null);
    parser.reset();
    saver.resetSave();
  };

  const handleManualEntry = () => {
    setView('manual');
  };

  const handleSave = (receipt: ParsedReceipt & { imageFilename: string }) => {
    saver.save(receipt);
  };

  // Manual entry: create empty data structure
  const emptyData: ParsedReceipt & { imageFilename: string } = {
    merchant: null,
    date: null,
    items: [],
    subtotal: null,
    tax: null,
    total: null,
    imageFilename: '',
  };

  return (
    <div className="app" data-testid="app">
      <header className="app-header">
        <h1 onClick={handleNewUpload} style={{ cursor: 'pointer' }}>
          Receipt Parser
        </h1>
        <nav>
          <button
            onClick={handleNewUpload}
            className={`nav-btn ${view === 'upload' ? 'active' : ''}`}
            data-testid="nav-upload"
          >
            Upload
          </button>
          <button
            onClick={() => {
              setView('list');
              saver.resetSave();
            }}
            className={`nav-btn ${view === 'list' ? 'active' : ''}`}
            data-testid="nav-saved"
          >
            Saved Receipts
          </button>
        </nav>
      </header>

      <main className="app-main">
        {view === 'list' && (
          <ReceiptList onNewUpload={handleNewUpload} />
        )}

        {view === 'upload' && !showResults && !showError && !parser.loading && (
          <ReceiptUpload onUpload={handleUpload} loading={parser.loading} />
        )}

        {parser.loading && <LoadingSpinner />}

        {showError && !showResults && (
          <div className="error-state" data-testid="error-state">
            <div className="banner banner-error">{parser.error}</div>
            <div className="error-actions">
              <button
                onClick={handleRetry}
                className="btn btn-primary"
                data-testid="error-retry-btn"
              >
                Try Again
              </button>
              <button
                onClick={handleManualEntry}
                className="btn btn-secondary"
                data-testid="manual-entry-btn"
              >
                Enter Manually
              </button>
              <button
                onClick={handleNewUpload}
                className="btn btn-secondary"
                data-testid="error-new-upload-btn"
              >
                Upload Different Image
              </button>
            </div>
          </div>
        )}

        {(showResults || view === 'manual') && (
          <ReceiptResults
            data={view === 'manual' ? emptyData : parser.data!}
            onSave={handleSave}
            onRetry={handleRetry}
            onNewUpload={handleNewUpload}
            saving={saver.saving}
            saved={!!saver.saved}
            saveError={saver.error}
          />
        )}
      </main>
    </div>
  );
}
