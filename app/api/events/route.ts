import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const eventSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  type: z.enum(['MEETUP', 'PARTY', 'DINNER', 'ACTIVITY', 'EXCLUSIVE', 'ONLINE']),
  location: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  isVirtual: z.boolean().default(false),
  virtualLink: z.string().url().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  maxAttendees: z.number().positive().optional(),
  requiresVIP: z.boolean().default(false),
  requiresApproval: z.boolean().default(false),
  price: z.number().min(0).default(0),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
})

// GET - Fetch all published events
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const upcoming = searchParams.get('upcoming') === 'true'

    const where: any = {
      status: 'PUBLISHED',
    }

    if (type) {
      where.type = type
    }

    if (upcoming) {
      where.startTime = {
        gte: new Date(),
      }
    }

    // Filter VIP events if user is not premium
    if (!session.user.isPremium) {
      where.requiresVIP = false
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            rsvps: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    })

    return NextResponse.json(events)
  } catch (error) {
    console.error('Error fetching events:', error)
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    )
  }
}

// POST - Create new event (Admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()
    const validatedData = eventSchema.parse(body)

    const event = await prisma.event.create({
      data: {
        ...validatedData,
        startTime: new Date(validatedData.startTime),
        endTime: new Date(validatedData.endTime),
        creatorId: session.user.id,
        status: 'PUBLISHED',
      },
    })

    return NextResponse.json(event, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid event data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating event:', error)
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    )
  }
}
