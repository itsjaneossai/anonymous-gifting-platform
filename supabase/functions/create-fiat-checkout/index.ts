import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const flutterwaveKey = Deno.env.get("FLW_SECRET_KEY");
  const siteUrl = Deno.env.get("SITE_URL");
  if (!supabaseUrl || !serviceKey || !flutterwaveKey || !siteUrl) {
    return json({ error: "Payment service is not configured." }, 503);
  }

  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const currency = String(body.currency ?? "NGN").toUpperCase();
    const message = String(body.message ?? "").trim();
    const amount = Number(body.amount);
    const allowed = (Deno.env.get("FLW_ALLOWED_CURRENCIES") ?? "NGN")
      .split(",").map((item) => item.trim().toUpperCase()).filter(Boolean);

    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return json({ error: "Enter a valid recipient username." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email for your payment receipt." }, 400);
    if (!allowed.includes(currency) || !["NGN", "USD", "GBP", "EUR"].includes(currency)) {
      return json({ error: "That currency is not enabled for this checkout." }, 400);
    }
    if (!Number.isFinite(amount) || amount < 100 || amount > 10000000 || Math.round(amount * 100) !== amount * 100) {
      return json({ error: "Enter an amount with at most two decimal places, within the permitted limits." }, 400);
    }
    if (message.length > 500) return json({ error: "Your message must be 500 characters or fewer." }, 400);

    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const { data: profile, error: profileError } = await db
      .from("profiles").select("id,username").eq("username", username).eq("is_published", true).maybeSingle();
    if (profileError || !profile) return json({ error: "We couldn't find that published recipient page." }, 404);

    const amountMinor = Math.round(amount * 100);
    const intentId = crypto.randomUUID();
    const txRef = `lh_${intentId.replaceAll("-", "")}`;
    const { error: intentError } = await db.from("gift_intents").insert({
      id: intentId, recipient_user_id: profile.id, rail: "fiat",
      amount_minor: amountMinor, currency, message, anonymous: true,
      status: "pending",
    });
    if (intentError) throw intentError;

    const { data: gift, error: giftError } = await db.from("gifts").insert({
      intent_id: intentId, recipient_user_id: profile.id, rail: "fiat",
      amount_minor: amountMinor, currency, message,
      sender_label: "Anonymous", status: "pending",
    }).select("id").single();
    if (giftError || !gift) throw giftError ?? new Error("Could not create gift record.");

    const { error: paymentError } = await db.from("payment_transactions").insert({
      gift_id: gift.id, provider: "flutterwave", provider_reference: txRef,
      provider_status: "initializing",
    });
    if (paymentError) throw paymentError;

    const checkout = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${flutterwaveKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: txRef, amount: amount.toFixed(2), currency,
        redirect_url: `${siteUrl.replace(/\/$/, "")}/payment-return`,
        customer: { email },
        customizations: { title: "Little Happiness", description: "A thoughtful anonymous gift" },
        meta: { gift_id: gift.id },
      }),
    });
    const checkoutResult = await checkout.json();
    if (!checkout.ok || checkoutResult?.status !== "success" || !checkoutResult?.data?.link) {
      await db.from("payment_transactions").update({ provider_status: "checkout_failed" }).eq("provider_reference", txRef);
      await db.from("gifts").update({ status: "failed" }).eq("id", gift.id);
      return json({ error: "The payment provider could not start checkout. Please try again." }, 502);
    }

    await db.from("payment_transactions").update({ provider_status: "checkout_created" }).eq("provider_reference", txRef);
    return json({ checkoutUrl: checkoutResult.data.link });
  } catch (error) {
    console.error("create-fiat-checkout failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "We couldn't start checkout. Please try again." }, 500);
  }
});
