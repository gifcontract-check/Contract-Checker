import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('STRIPE_SECRET_KEY is not set in production environment.');
  } else {
    console.warn('STRIPE_SECRET_KEY is not set. Stripe functionality will be disabled.');
  }
}

export const stripe = secretKey ? new Stripe(secretKey, {
  apiVersion: '2024-06-20',
  typescript: true,
}) : null;
