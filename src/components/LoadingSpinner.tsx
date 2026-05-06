export function LoadingSpinner() {
  return (
    <div className="loading-spinner" data-testid="loading-spinner">
      <div className="spinner" />
      <p>Parsing receipt...</p>
    </div>
  );
}
