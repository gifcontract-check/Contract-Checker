import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;
export const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;


if (!secretKey || !webhookSecret) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Stripe keys are not set in production environment.');
  } else {
    console.warn('Stripe keys are not set. Stripe functionality will be disabled.');
  }
}

export const stripe = secretKey ? new Stripe(secretKey, {
  apiVersion: '2024-06-20',
  typescript: true,
}) : null;
