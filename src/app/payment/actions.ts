"use server";

import { stripe } from "@/lib/stripe/server";
import { headers } from "next/headers";
import { redirect } from 'next/navigation';
import { adminAuth } from "@/lib/firebase-admin";

export async function createCheckoutSession(): Promise<{ error?: string }> {
    const idToken = headers().get('Authorization')?.split('Bearer ')[1];

    if (!idToken) {
        return { error: "Utilisateur non authentifié." };
    }

    if (!stripe) {
        return { error: "La configuration de Stripe est incomplète." };
    }
    
    let decodedToken;
    try {
        decodedToken = await adminAuth.verifyIdToken(idToken);
    } catch (error) {
        return { error: "Session invalide. Veuillez vous reconnecter." };
    }
    
    const { uid, email } = decodedToken;

    const host = headers().get('host');
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
    const origin = `${protocol}://${host}`;

    let session;
    try {
        session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'subscription',
            customer_email: email,
            client_reference_id: uid,
            line_items: [
                {
                    price_data: {
                        currency: 'eur',
                        product_data: {
                            name: 'ContractCheck Pro',
                            description: 'Analyses de contrats illimitées',
                        },
                        unit_amount: 999, // 9.99€ in cents
                        recurring: {
                            interval: 'month',
                        },
                    },
                    quantity: 1,
                },
            ],
            success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/`,
            // Pass user ID to webhook
            subscription_data: {
                metadata: {
                    userId: uid
                }
            }
        });

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'Une erreur inconnue est survenue.';
        return { error: `Erreur Stripe : ${errorMessage}` };
    }

    if (session?.url) {
        redirect(session.url);
    } else {
         return { error: "Impossible de créer la session de paiement." };
    }
}
