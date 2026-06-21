import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: prices, error: fetchErr } = await supabase
    .from("market_prices")
    .select("*");

  if (fetchErr || !prices) {
    return new Response(JSON.stringify({ error: fetchErr?.message ?? "No prices" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const updated: Record<string, unknown>[] = [];

  for (const row of prices) {
    const cat = row.category as string;
    const price = Number(row.price);
    const fair = Number(row.fair_value ?? price);

    // Volatility by category: stocks wilder, ETFs moderate, indices tight
    const sigma = cat === "stock" ? 0.0015 : cat === "etf" ? 0.0008 : 0.0004;

    // Box-Muller for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(Math.max(u1, 0.0001))) * Math.cos(2 * Math.PI * u2);

    // Brownian motion with mean reversion
    const randomReturn = z * sigma;
    const meanReversion = ((fair - price) / fair) * 0.003; // pull toward fair value

    const newPrice = price * (1 + randomReturn + meanReversion);
    const clamped = Math.max(price * 0.98, Math.min(price * 1.02, newPrice));

    const prevClose = Number(row.prev_close);
    const changeAmount = clamped - prevClose;
    const changePct = prevClose > 0 ? (changeAmount / prevClose) * 100 : 0;

    updated.push({
      code: row.code,
      price: Math.round(clamped * 1000) / 1000,
      change_val: Math.round(changeAmount * 1000) / 1000,
      change_pct: Math.round(changePct * 100) / 100,
    });
  }

  // Batch update using upsert for efficiency
  for (const u of updated) {
    await supabase.from("market_prices")
      .update({
        price: u.price,
        change_val: u.change_val,
        change_pct: u.change_pct,
        updated_at: new Date().toISOString(),
      })
      .eq("code", u.code as string);
  }

  return new Response(JSON.stringify({
    success: true,
    count: updated.length,
    tick: new Date().toISOString(),
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});