import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ApplicationForm from '@/components/ApplicationForm'

export default async function ApplyPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin?callbackUrl=/apply')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Membership Application
          </h1>
          <p className="text-xl text-gray-300">
            Tell us about yourself and why you'd like to join our exclusive community
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <ApplicationForm />
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-300 text-sm">
            Application fee: $25 (one-time, non-refundable)
          </p>
          <p className="text-gray-400 text-sm mt-2">
            By submitting this application, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  )
}
