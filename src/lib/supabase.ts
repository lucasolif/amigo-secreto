import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://exemplo.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "chave-de-exemplo",
  { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } }
);

export async function entrarComGoogle(voltarPara: string) {
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin + voltarPara,
      queryParams: { prompt: "select_account" },
    },
  });
}

export function mensagemErro(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: string }).message);
  return "Algo deu errado. Tente novamente.";
}
