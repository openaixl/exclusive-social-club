import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const rsvpSchema = z.object({
  guestCount: z.number().min(1).max(5).default(1),
  notes: z.string().max(500).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = rsvpSchema.parse(body)

    // Get event details
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            rsvps: {
              where: {
                status: { in: ['CONFIRMED', 'PENDING'] },
              },
            },
          },
        },
      },
    })

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    // Check if event is full
    if (
      event.maxAttendees &&
      event._count.rsvps >= event.maxAttendees
    ) {
      return NextResponse.json(
        { error: 'Event is full' },
        { status: 400 }
      )
    }

    // Check if user already has an RSVP
    const existingRSVP = await prisma.eventRSVP.findUnique({
      where: {
        eventId_userId: {
          eventId: params.id,
          userId: session.user.id,
        },
      },
    })

    if (existingRSVP) {
      return NextResponse.json(
        { error: 'You have already RSVP\'d to this event' },
        { status: 400 }
      )
    }

    // Check VIP requirement
    if (event.requiresVIP && !session.user.isPremium) {
      return NextResponse.json(
        { error: 'This event requires VIP membership' },
        { status: 403 }
      )
    }

    // Create RSVP
    const rsvp = await prisma.eventRSVP.create({
      data: {
        eventId: params.id,
        userId: session.user.id,
        guestCount: validatedData.guestCount,
        notes: validatedData.notes,
        status: event.requiresApproval ? 'PENDING' : 'CONFIRMED',
        hasPaid: event.price === 0,
      },
    })

    // Update event attendee count
    await prisma.event.update({
      where: { id: params.id },
      data: {
        currentAttendees: {
          increment: validatedData.guestCount,
        },
      },
    })

    return NextResponse.json(rsvp, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid RSVP data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating RSVP:', error)
    return NextResponse.json(
      { error: 'Failed to create RSVP' },
      { status: 500 }
    )
  }
}

// DELETE - Cancel RSVP
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const rsvp = await prisma.eventRSVP.findUnique({
      where: {
        eventId_userId: {
          eventId: params.id,
          userId: session.user.id,
        },
      },
    })

    if (!rsvp) {
      return NextResponse.json({ error: 'RSVP not found' }, { status: 404 })
    }

    // Update RSVP status to cancelled
    await prisma.eventRSVP.update({
      where: {
        eventId_userId: {
          eventId: params.id,
          userId: session.user.id,
        },
      },
      data: {
        status: 'CANCELLED',
      },
    })

    // Update event attendee count
    await prisma.event.update({
      where: { id: params.id },
      data: {
        currentAttendees: {
          decrement: rsvp.guestCount,
        },
      },
    })

    return NextResponse.json({ message: 'RSVP cancelled successfully' })
  } catch (error) {
    console.error('Error cancelling RSVP:', error)
    return NextResponse.json(
      { error: 'Failed to cancel RSVP' },
      { status: 500 }
    )
  }
}
