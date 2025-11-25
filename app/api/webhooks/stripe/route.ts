import { NextRequest, NextResponse } from 'next/server'
import { stripe, verifyWebhookSignature } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { PaymentType, PaymentStatus } from '@prisma/client'

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      )
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(body, signature)

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any
        await handleCheckoutCompleted(session)
        break
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any
        await handlePaymentSucceeded(paymentIntent)
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any
        await handlePaymentFailed(paymentIntent)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutCompleted(session: any) {
  const { userId, type } = session.metadata

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      userId,
      type: type as PaymentType,
      status: PaymentStatus.COMPLETED,
      amount: session.amount_total / 100, // Convert from cents
      currency: session.currency,
      stripeSessionId: session.id,
      stripePaymentIntentId: session.payment_intent,
      completedAt: new Date(),
      description: `Payment for ${type}`,
    },
  })

  // Update user based on payment type
  if (type === 'APPLICATION_FEE') {
    // Update application payment status
    await prisma.application.updateMany({
      where: { userId },
      data: {
        hasPaid: true,
        paymentId: payment.id,
      },
    })

    // Update user to reflect paid application
    await prisma.user.update({
      where: { id: userId },
      data: {
        applicationStatus: 'UNDER_REVIEW',
      },
    })
  } else if (type === 'PREMIUM_UPGRADE') {
    // Upgrade user to premium
    const premiumUntil = new Date()
    premiumUntil.setMonth(premiumUntil.getMonth() + 1) // 1 month

    await prisma.user.update({
      where: { id: userId },
      data: {
        isPremium: true,
        premiumUntil,
        role: 'VIP',
      },
    })
  }

  console.log('Payment completed:', payment.id)
}

async function handlePaymentSucceeded(paymentIntent: any) {
  const { userId, type } = paymentIntent.metadata

  await prisma.payment.updateMany({
    where: { stripePaymentIntentId: paymentIntent.id },
    data: {
      status: PaymentStatus.COMPLETED,
      completedAt: new Date(),
    },
  })

  console.log('Payment intent succeeded:', paymentIntent.id)
}

async function handlePaymentFailed(paymentIntent: any) {
  await prisma.payment.updateMany({
    where: { stripePaymentIntentId: paymentIntent.id },
    data: {
      status: PaymentStatus.FAILED,
    },
  })

  console.log('Payment intent failed:', paymentIntent.id)
}
