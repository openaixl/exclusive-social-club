import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ApplicationStatus } from '@prisma/client'
import { z } from 'zod'

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'WAITLISTED']),
  reviewNotes: z.string().optional(),
  score: z.number().min(1).max(10).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Check if user is admin
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()
    const validatedData = reviewSchema.parse(body)

    // Update application
    const application = await prisma.application.update({
      where: { id: params.id },
      data: {
        status: validatedData.status as ApplicationStatus,
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNotes: validatedData.reviewNotes,
        score: validatedData.score,
      },
      include: {
        user: true,
      },
    })

    // Update user's application status and role if approved
    if (validatedData.status === 'APPROVED') {
      await prisma.user.update({
        where: { id: application.userId },
        data: {
          applicationStatus: 'APPROVED',
          role: 'MEMBER',
        },
      })
    } else if (validatedData.status === 'REJECTED') {
      await prisma.user.update({
        where: { id: application.userId },
        data: {
          applicationStatus: 'REJECTED',
        },
      })
    }

    return NextResponse.json(application)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid review data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error reviewing application:', error)
    return NextResponse.json(
      { error: 'Failed to review application' },
      { status: 500 }
    )
  }
}
