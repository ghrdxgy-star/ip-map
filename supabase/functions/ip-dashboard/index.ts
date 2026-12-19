import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigin = "https://ghrdxgy-star.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST" || req.headers.get("origin") !== allowedOrigin) {
    return new Response("Not found", { status: 404, headers: corsHeaders });
  }

  try {
    const { password } = await req.json();
    const expected = Deno.env.get("DASHBOARD_PASSWORD");
    if (typeof password !== "string" || !expected) {
      return new Response(JSON.stringify({ error: "Ugyldig forespørsel" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const [providedHash, expectedHash] = await Promise.all([digest(password), digest(expected)]);
    if (!sameBytes(providedHash, expectedHash)) {
      return new Response(JSON.stringify({ error: "Feil passord" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await db.from("ip_shares")
      .select("id, ip_address, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;

    return new Response(JSON.stringify({ data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Kunne ikke hente oversikten" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
