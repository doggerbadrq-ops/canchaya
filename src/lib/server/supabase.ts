import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente de Supabase SOLO para el servidor.
 * Usa la service role key: nunca debe llegar al navegador
 * (por eso NO lleva el prefijo NEXT_PUBLIC_ y el archivo importa "server-only").
 */
let cliente: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (cliente !== undefined) return cliente;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  cliente = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return cliente;
}
