// Tarjeta centrada que comparten las pantallas de login y registro.
export default function AuthCard({ title, children }) {
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">{title}</h1>
        {children}
      </div>
    </section>
  );
}
