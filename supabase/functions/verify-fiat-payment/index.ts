import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const flutterwaveKey = Deno.env.get("FLW_SECRET_KEY");
  if (!url || !serviceKey || !flutterwaveKey) return json({ error: "Payment verification is not configured." }, 503);

  try {
    const body = await req.json();
    const transactionId = String(body.transactionId ?? "").trim();
    const txRef = String(body.txRef ?? "").trim();
    if (!/^\d{1,30}$/.test(transactionId) || !/^lh_[a-f0-9]{32}$/.test(txRef)) {
      return json({ error: "Invalid payment reference." }, 400);
    }

    const db = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: payment, error } = await db.from("payment_transactions")
      .select("id,gift_id,provider_reference").eq("provider_reference", txRef).maybeSingle();
    if (error || !payment) return json({ error: "Payment reference not found." }, 404);

    const response = await fetch(`https://api.flutterwave.com/v3/transactions/${transactionId}/verify`, {
      headers: { Authorization: `Bearer ${flutterwaveKey}` },
    });
    const result = await response.json();
    const tx = result?.data;
    if (!response.ok || result?.status !== "success" || !tx) return json({ error: "Could not verify this payment yet." }, 502);

    const { data: gift, error: giftError } = await db.from("gifts")
      .select("id,intent_id,amount_minor,currency,status").eq("id", payment.gift_id).single();
    if (giftError || !gift) return json({ error: "Gift record not found." }, 404);

    const valid = tx.status === "successful"
      && String(tx.tx_ref) === txRef
      && String(tx.currency).toUpperCase() === gift.currency
      && Number(tx.amount) >= Number(gift.amount_minor) / 100;

    if (!valid) return json({ verified: false, message: "Payment is not confirmed. Please do not retry until you check your payment status." });

    if (gift.status === "pending") {
      const now = new Date().toISOString();
      const { error: updateError } = await db.from("gifts").update({ status: "confirmed", confirmed_at: now })
        .eq("id", gift.id).eq("status", "pending");
      if (updateError) throw updateError;
      await db.from("gift_intents").update({ status: "confirmed" }).eq("id", gift.intent_id);
    }
    await db.from("payment_transactions").update({
      provider_transaction_id: transactionId, provider_status: "verified", verified_at: new Date().toISOString(),
    }).eq("id", payment.id);
    return json({ verified: true, message: "Your payment has been verified. Thank you for sending a little happiness." });
  } catch (error) {
    console.error("verify-fiat-payment failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Payment verification is temporarily unavailable." }, 500);
  }
});
