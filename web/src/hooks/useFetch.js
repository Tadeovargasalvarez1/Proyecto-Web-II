// Ejecuta una función async y expone { data, loading, error, reload } (RT-F04, RT-F06).
// Se vuelve a ejecutar cuando cambia algún valor de deps.
import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api.js';

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fetcher, deps);

  const reload = useCallback(() => {
    setLoading(true);
    setError('');
    return load()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
