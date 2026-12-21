import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const flutterwaveKey = Deno.env.get("FLW_SECRET_KEY");
  const webhookHash = Deno.env.get("FLW_WEBHOOK_HASH");
  if (!supabaseUrl || !serviceKey || !flutterwaveKey || !webhookHash) {
    return json({ error: "Webhook is not configured." }, 503);
  }

  const suppliedHash = req.headers.get("verif-hash");
  if (!suppliedHash || suppliedHash !== webhookHash) return json({ error: "Invalid signature." }, 401);

  try {
    const payload = await req.json();
    const eventId = String(payload?.id ?? payload?.data?.id ?? "");
    const eventType = String(payload?.event ?? "unknown");
    if (!eventId) return json({ received: true });

    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const { data: event, error: eventError } = await db.from("webhook_events").insert({
      provider: "flutterwave", provider_event_id: eventId, event_type: eventType,
    }).select("id").maybeSingle();

    if (eventError?.code === "23505") return json({ received: true, duplicate: true });
    if (eventError || !event) throw eventError ?? new Error("Could not register webhook event.");

    const transactionId = String(payload?.data?.id ?? "");
    if (!transactionId || !["charge.completed", "transfer.completed"].includes(eventType)) {
      await db.from("webhook_events").update({ processed_at: new Date().toISOString() }).eq("id", event.id);
      return json({ received: true });
    }

    const verifyResponse = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`, {
      headers: { Authorization: `Bearer ${flutterwaveKey}` },
    });
    const verification = await verifyResponse.json();
    const tx = verification?.data;
    if (!verifyResponse.ok || verification?.status !== "success" || !tx) {
      throw new Error("Flutterwave transaction verification failed.");
    }

    const txRef = String(tx.tx_ref ?? "");
    const { data: payment, error: paymentError } = await db
      .from("payment_transactions").select("id,gift_id,provider_reference").eq("provider_reference", txRef).maybeSingle();
    if (paymentError || !payment) throw paymentError ?? new Error("Payment reference not found.");

    const { data: gift, error: giftError } = await db
      .from("gifts").select("id,amount_minor,currency,status").eq("id", payment.gift_id).single();
    if (giftError || !gift) throw giftError ?? new Error("Gift record not found.");

    const expectedAmount = Number(gift.amount_minor) / 100;
    const paidAmount = Number(tx.amount);
    const valid = tx.status === "successful"
      && String(tx.tx_ref) === payment.provider_reference
      && String(tx.currency).toUpperCase() === gift.currency
      && Number.isFinite(paidAmount) && paidAmount >= expectedAmount;

    if (!valid) {
      await db.from("payment_transactions").update({
        provider_transaction_id: transactionId, provider_status: "verification_mismatch",
      }).eq("id", payment.id);
      await db.from("webhook_events").update({ processed_at: new Date().toISOString() }).eq("id", event.id);
      return json({ received: true, verified: false });
    }

    if (gift.status === "pending") {
      const now = new Date().toISOString();
      const { error: updateGiftError } = await db.from("gifts").update({
        status: "confirmed", confirmed_at: now,
      }).eq("id", gift.id).eq("status", "pending");
      if (updateGiftError) throw updateGiftError;
      await db.from("gift_intents").update({ status: "confirmed" }).eq("id", (await db.from("gifts").select("intent_id").eq("id", gift.id).single()).data?.intent_id);
    }

    await db.from("payment_transactions").update({
      provider_transaction_id: transactionId, provider_status: "verified", verified_at: new Date().toISOString(),
    }).eq("id", payment.id);
    await db.from("webhook_events").update({ processed_at: new Date().toISOString() }).eq("id", event.id);
    return json({ received: true, verified: true });
  } catch (error) {
    console.error("flutterwave-webhook failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Webhook processing failed." }, 500);
  }
});
