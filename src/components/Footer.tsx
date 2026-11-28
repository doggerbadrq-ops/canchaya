export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p>© {new Date().getFullYear()} CanchaYa · Lima, Perú</p>
          <p>Atención: lunes a domingo de 7:00 a 23:00 · <a href="mailto:hola@canchaya.pe" className="text-brand-700 hover:underline">hola@canchaya.pe</a></p>
        </div>
        <p>Proyecto del Programa de Especialización en Despliegue Continuo con Vercel</p>
      </div>
    </footer>
  );
}
