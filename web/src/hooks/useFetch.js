// Ejecuta una función async y expone { data, loading, error, reload } (RT-F04, RT-F06).
// Se vuelve a ejecutar (con "cargando") cuando cambia algún valor de deps.
// reload() vuelve a pedir los datos sin ocultar los actuales, para no desmontar la pantalla.
import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api.js';

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fetcher, deps);

  const reload = useCallback(
    () => load()
      .then((result) => { setData(result); setError(''); })
      .catch((err) => setError(getErrorMessage(err))),
    [load],
  );

  useEffect(() => {
    setLoading(true);
    setError('');
    reload().finally(() => setLoading(false));
  }, [reload]);

  return { data, loading, error, reload };
}
