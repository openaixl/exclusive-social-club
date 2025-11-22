import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import ApplicationReviewCard from '@/components/ApplicationReviewCard'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  // Fetch pending applications
  const pendingApplications = await prisma.application.findMany({
    where: {
      status: { in: ['PENDING', 'UNDER_REVIEW'] },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          tiktokUsername: true,
          tiktokFollowerCount: true,
          age: true,
          location: true,
          occupation: true,
          bio: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  // Fetch stats
  const stats = await prisma.$transaction([
    prisma.application.count({ where: { status: 'PENDING' } }),
    prisma.application.count({ where: { status: 'APPROVED' } }),
    prisma.application.count({ where: { status: 'REJECTED' } }),
    prisma.user.count({ where: { role: 'MEMBER' } }),
    prisma.event.count({ where: { status: 'PUBLISHED' } }),
  ])

  const [pendingCount, approvedCount, rejectedCount, memberCount, eventCount] = stats

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Application Review & Management</p>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="/dashboard"
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Back to Dashboard
              </a>
              <span className="text-sm text-gray-600">{session.user.email}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Pending</h3>
            <p className="mt-2 text-3xl font-bold text-yellow-600">{pendingCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Approved</h3>
            <p className="mt-2 text-3xl font-bold text-green-600">{approvedCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Rejected</h3>
            <p className="mt-2 text-3xl font-bold text-red-600">{rejectedCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Members</h3>
            <p className="mt-2 text-3xl font-bold text-blue-600">{memberCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Events</h3>
            <p className="mt-2 text-3xl font-bold text-purple-600">{eventCount}</p>
          </div>
        </div>

        {/* Pending Applications */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Pending Applications ({pendingCount})
          </h2>

          {pendingApplications.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-500 text-lg">
                No pending applications at the moment
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingApplications.map((application) => (
                <ApplicationReviewCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
