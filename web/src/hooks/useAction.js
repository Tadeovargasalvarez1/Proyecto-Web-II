// Ejecuta una acción que llama a la API (guardar, borrar, publicar...) y expone { run, busy, error }.
// run(fn) devuelve true si salió bien; si falla, error queda con el mensaje de la API.
import { useCallback, useState } from 'react';
import { getErrorMessage } from '../services/api.js';

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = useCallback(async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return { run, busy, error };
}
