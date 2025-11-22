import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  // Fetch user's application status
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      applications: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  })

  // Fetch upcoming events
  const upcomingEvents = await prisma.event.findMany({
    where: {
      status: 'PUBLISHED',
      startTime: { gte: new Date() },
      OR: [
        { requiresVIP: false },
        { requiresVIP: true, creator: { isPremium: true } },
      ],
    },
    take: 6,
    orderBy: { startTime: 'asc' },
    include: {
      creator: {
        select: { name: true, image: true },
      },
    },
  })

  // Fetch user's RSVPs
  const userRsvps = await prisma.eventRSVP.findMany({
    where: {
      userId: session.user.id,
      status: { in: ['CONFIRMED', 'PENDING'] },
    },
    include: {
      event: true,
    },
    orderBy: {
      event: {
        startTime: 'asc',
      },
    },
  })

  const application = user?.applications[0]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Exclusive Social Club
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {session.user.email}
              </span>
              {session.user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Application Status Banner */}
        {user?.applicationStatus === 'PENDING' && (
          <div className="mb-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-yellow-900 mb-2">
              Application Pending
            </h2>
            <p className="text-yellow-800">
              Your application is under review. We'll notify you once it's been processed.
            </p>
          </div>
        )}

        {user?.applicationStatus === 'APPROVED' && (
          <div className="mb-8 bg-green-50 border border-green-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-green-900 mb-2">
              Welcome to the Club! 🎉
            </h2>
            <p className="text-green-800">
              Your application has been approved. Start exploring events and connecting with members.
            </p>
          </div>
        )}

        {!application && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-blue-900 mb-2">
              Complete Your Application
            </h2>
            <p className="text-blue-800 mb-4">
              To access all features, please complete your membership application.
            </p>
            <Link
              href="/apply"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Start Application
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Membership</h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {user?.role || 'Applicant'}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Events RSVP'd</h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {userRsvps.length}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Status</h3>
            <p className="mt-2 text-xl font-bold text-gray-900">
              {user?.isPremium ? '⭐ VIP Member' : '✓ Member'}
            </p>
          </div>
        </div>

        {/* My Events */}
        {userRsvps.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Events</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {userRsvps.map((rsvp) => (
                <div key={rsvp.id} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {rsvp.event.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(rsvp.event.startTime).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    📍 {rsvp.event.location || 'Virtual Event'}
                  </p>
                  <div className="mt-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        rsvp.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {rsvp.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Events */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Upcoming Events
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="h-48 bg-gradient-to-br from-purple-500 to-pink-500" />
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {event.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {event.description}
                  </p>
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>
                      📅{' '}
                      {new Date(event.startTime).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p>📍 {event.location || 'Virtual'}</p>
                    <p>
                      👥 {event.currentAttendees}
                      {event.maxAttendees ? `/${event.maxAttendees}` : ''}
                    </p>
                  </div>
                  <button className="mt-4 w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    RSVP
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
