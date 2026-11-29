// RF-04: catálogo con búsqueda por título, filtro por categoría y paginación.
// Los filtros viven en la URL (?q=&categoria=&page=) para poder compartir y recargar.
import { useSearchParams } from 'react-router-dom';
import CourseCard from '../../components/common/CourseCard.jsx';
import DataState from '../../components/common/DataState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { getCatalog } from '../../services/cursos.service.js';
import { CATEGORIES } from '../../utils/constants.js';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const categoria = searchParams.get('categoria') || '';
  const page = Number(searchParams.get('page')) || 1;

  const { data, loading, error } = useFetch(
    () => getCatalog({ q: q || undefined, categoria: categoria || undefined, page }),
    [q, categoria, page],
  );

  // Cambiar un filtro vuelve a la página 1.
  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const chipClass = (active) => `rounded-full px-3 py-1 text-sm ring-1 ${active ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-700 ring-slate-200'}`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Cursos disponibles</h1>

      <input
        type="search"
        defaultValue={q}
        placeholder="Buscar cursos por título…"
        aria-label="Buscar cursos por título"
        onKeyDown={(event) => event.key === 'Enter' && setFilter('q', event.currentTarget.value.trim())}
        className="mt-6 w-full rounded-lg border border-slate-300 px-3 py-2 sm:max-w-md"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={chipClass(!categoria)} onClick={() => setFilter('categoria', '')}>Todas</button>
        {CATEGORIES.map((name) => (
          <button key={name} type="button" className={chipClass(categoria === name)} onClick={() => setFilter('categoria', name)}>{name}</button>
        ))}
      </div>

      <div className="mt-8">
        <DataState loading={loading} error={error} empty={data?.items.length === 0} emptyText="No hay cursos que coincidan con tu búsqueda">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.items.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
          <Pagination page={page} totalPages={data?.totalPages} onChange={(value) => setFilter('page', String(value))} />
        </DataState>
      </div>
    </section>
  );
}
