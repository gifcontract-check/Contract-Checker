import { stripe, webhookSecret } from "@/lib/stripe/server";
import { headers } from "next/headers";
import type Stripe from "stripe";
import { setUserProStatus } from "@/services/user-service";

export async function POST(req: Request) {
    const body = await req.text();
    const signature = headers().get("Stripe-Signature") as string;
    
    if (!webhookSecret) {
        console.error("Stripe webhook secret is not set.");
        return new Response("Webhook secret not configured.", { status: 500 });
    }

    let event: Stripe.Event;

    try {
        event = stripe!.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error";
        console.log(`❌ Error message: ${errorMessage}`);
        return new Response(`Webhook Error: ${errorMessage}`, { status: 400 });
    }

    console.log("✅ Stripe webhook event received:", event.type);

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object as Stripe.Checkout.Session;
                if (session.mode === 'subscription' && session.subscription) {
                    const userId = session.client_reference_id;
                    if (!userId) {
                        console.error("❌ No userId found in checkout session");
                        break;
                    }
                    console.log(`🔔 Provisioning Pro plan for user ${userId}`);
                    await setUserProStatus(userId, true);
                }
                break;
            }
             case 'customer.subscription.deleted': {
                const subscription = event.data.object as Stripe.Subscription;
                const userId = subscription.metadata.userId;
                 if (!userId) {
                    console.error("❌ No userId found in subscription metadata for deletion");
                    break;
                 }
                console.log(`🔔 Subscription deleted for user ${userId}. Revoking Pro status.`);
                await setUserProStatus(userId, false);
                break;
            }
            default:
                // console.log(`Unhandled event type ${event.type}`);
        }
    } catch (error) {
        console.error("Error handling webhook event:", error);
        return new Response("Webhook handler failed.", { status: 500 });
    }

    return new Response(null, { status: 200 });
}
