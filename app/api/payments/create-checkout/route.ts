import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createCheckoutSession, PAYMENT_AMOUNTS } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const checkoutSchema = z.object({
  type: z.enum(['APPLICATION_FEE', 'MEMBERSHIP_FEE', 'EVENT_TICKET', 'PREMIUM_UPGRADE']),
  eventId: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = checkoutSchema.parse(body)

    let amount: number
    let description: string

    // Determine amount and description based on payment type
    switch (validatedData.type) {
      case 'APPLICATION_FEE':
        amount = PAYMENT_AMOUNTS.APPLICATION_FEE
        description = 'Exclusive Social Club - Application Fee'
        break

      case 'PREMIUM_UPGRADE':
        amount = PAYMENT_AMOUNTS.PREMIUM_MONTHLY
        description = 'Exclusive Social Club - Premium Membership'
        break

      case 'EVENT_TICKET':
        if (!validatedData.eventId) {
          return NextResponse.json(
            { error: 'Event ID required for event ticket' },
            { status: 400 }
          )
        }

        const event = await prisma.event.findUnique({
          where: { id: validatedData.eventId },
        })

        if (!event) {
          return NextResponse.json(
            { error: 'Event not found' },
            { status: 404 }
          )
        }

        amount = Math.round((event.price || 0) * 100) // Convert to cents
        description = `Event Ticket - ${event.title}`
        break

      default:
        return NextResponse.json(
          { error: 'Invalid payment type' },
          { status: 400 }
        )
    }

    // Create pending payment record
    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        type: validatedData.type,
        status: 'PENDING',
        amount: amount / 100, // Store in dollars
        currency: 'usd',
        description,
      },
    })

    // Create Stripe checkout session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const checkoutSession = await createCheckoutSession({
      userId: session.user.id,
      userEmail: session.user.email!,
      amount,
      type: validatedData.type,
      description,
      successUrl: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${appUrl}/payment/cancelled`,
    })

    // Update payment with Stripe session ID
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        stripeSessionId: checkoutSession.id,
      },
    })

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating checkout session:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
