// src/components/LoadingState.jsx
// Muestra un spinner mientras carga o una alerta si la API falló.
export default function LoadingState({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5" role="status">
        <div className="spinner-border text-warning me-2" aria-hidden="true" />
        <span>Cargando...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
        <span>{error}</span>
        {onRetry && (
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </div>
    );
  }

  return children;
}
