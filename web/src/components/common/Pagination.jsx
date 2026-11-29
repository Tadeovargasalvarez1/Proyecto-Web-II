// Botones Anterior / Siguiente con la página actual.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const buttonClass = 'rounded-lg px-3 py-2 text-sm ring-1 ring-slate-200 disabled:opacity-40';

  return (
    <nav aria-label="Paginación" className="mt-8 flex items-center justify-center gap-3">
      <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>Anterior</button>
      <span className="text-sm text-slate-600">Página {page} de {totalPages}</span>
      <button type="button" className={buttonClass} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Siguiente</button>
    </nav>
  );
}
