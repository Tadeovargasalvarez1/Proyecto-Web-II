// Campo de formulario con etiqueta y mensaje de error. Compatible con register() de React Hook Form.
// as="select" o as="textarea" cambia el elemento; las <option> van como children.
const fieldClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100';

export default function Input({ label, error, id, as: Element = 'input', ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
      <Element id={id} aria-invalid={Boolean(error)} className={fieldClass} {...props} />
      {error && <p className="mt-1 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
