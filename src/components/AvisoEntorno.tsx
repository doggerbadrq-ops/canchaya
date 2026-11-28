/**
 * Banda superior que cambia según el entorno de Vercel.
 * - NEXT_PUBLIC_VERCEL_ENV la expone Vercel automáticamente (production | preview | development).
 * - NEXT_PUBLIC_ANUNCIO la definimos nosotros con un valor distinto por entorno.
 */
export function AvisoEntorno() {
  const entorno = process.env.NEXT_PUBLIC_VERCEL_ENV;
  const anuncio = process.env.NEXT_PUBLIC_ANUNCIO;
  const rama = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF;

  if (entorno === "preview") {
    return (
      <div className="bg-amber-400 px-4 py-1.5 text-center text-xs font-semibold text-amber-950">
        🔍 PREVIEW · rama <code>{rama}</code> · esto no es producción
      </div>
    );
  }
  if (!anuncio) return null;
  return <div className="bg-brand-700 px-4 py-1.5 text-center text-xs font-medium text-white">{anuncio}</div>;
}
