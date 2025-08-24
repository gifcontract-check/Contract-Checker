"use server";

import { stripe } from "@/lib/stripe/server";
import { headers } from "next/headers";
import { redirect } from 'next/navigation';

export async function createCheckoutSession(email: string): Promise<{ error?: string }> {
    if (!stripe) {
        return { error: "La configuration de Stripe est incomplète." };
    }

    const host = headers().get('host');
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
    const origin = `${protocol}://${host}`;

    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'subscription',
            customer_email: email,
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
            cancel_url: `${origin}/payment`,
        });

        if (session.url) {
            redirect(session.url);
        } else {
             return { error: "Impossible de créer la session de paiement." };
        }

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'Une erreur inconnue est survenue.';
        return { error: `Erreur Stripe : ${errorMessage}` };
    }
}
