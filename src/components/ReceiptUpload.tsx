import { useState, useCallback, DragEvent, ChangeEvent } from 'react';

interface Props {
  onUpload: (file: File) => void;
  loading: boolean;
}

export function ReceiptUpload({ onUpload, loading }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f && (f.type === 'image/jpeg' || f.type === 'image/png')) {
        handleFile(f);
      }
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleSubmit = () => {
    if (file) onUpload(file);
  };

  return (
    <div className="upload-section">
      <div
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        data-testid="upload-drop-zone"
      >
        {preview ? (
          <img src={preview} alt="Receipt preview" className="upload-preview" />
        ) : (
          <div className="drop-zone-content">
            <p className="drop-zone-icon">📄</p>
            <p>Drag & drop a receipt image here</p>
            <p className="drop-zone-hint">or click to browse</p>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleChange}
          className="file-input"
          data-testid="upload-file-input"
        />
      </div>

      <div className="upload-actions">
        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          className="btn btn-primary"
          data-testid="upload-submit-btn"
        >
          {loading ? 'Parsing...' : 'Parse Receipt'}
        </button>
        {file && (
          <button
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
            className="btn btn-secondary"
            data-testid="upload-clear-btn"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
