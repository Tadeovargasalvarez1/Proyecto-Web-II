// Muestra carga, error o lista vacía; si no aplica ninguno, renderiza children (RT-F06).
export default function DataState({ loading, error, empty, emptyText = 'No hay datos', children }) {
  if (loading) return <p className="py-12 text-center text-slate-500">Cargando…</p>;
  if (error) return <p role="alert" className="rounded-lg bg-rose-50 p-4 text-center text-rose-700">{error}</p>;
  if (empty) return <p className="rounded-lg bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">{emptyText}</p>;
  return children;
}
