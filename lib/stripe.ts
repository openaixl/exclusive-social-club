import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not defined in environment variables')
}

// Initialize Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
})

// Payment amount constants
export const PAYMENT_AMOUNTS = {
  APPLICATION_FEE: parseInt(process.env.APPLICATION_FEE_AMOUNT || '2500'), // $25.00
  PREMIUM_MONTHLY: parseInt(process.env.PREMIUM_MEMBERSHIP_MONTHLY || '1999'), // $19.99
}

// Helper function to create a checkout session
export async function createCheckoutSession({
  userId,
  userEmail,
  amount,
  type,
  description,
  successUrl,
  cancelUrl,
}: {
  userId: string
  userEmail: string
  amount: number
  type: 'APPLICATION_FEE' | 'MEMBERSHIP_FEE' | 'EVENT_TICKET' | 'PREMIUM_UPGRADE'
  description: string
  successUrl: string
  cancelUrl: string
}) {
  const session = await stripe.checkout.sessions.create({
    customer_email: userEmail,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: description,
            description: `Exclusive Social Club - ${type}`,
          },
          unit_amount: amount,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId,
      type,
    },
  })

  return session
}

// Helper function to create a payment intent
export async function createPaymentIntent({
  amount,
  userId,
  type,
  description,
}: {
  amount: number
  userId: string
  type: string
  description: string
}) {
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    metadata: {
      userId,
      type,
      description,
    },
  })

  return paymentIntent
}

// Helper function to verify webhook signature
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not defined')
  }

  return stripe.webhooks.constructEvent(payload, signature, webhookSecret)
}
