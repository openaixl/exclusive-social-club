'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

interface ApplicationReviewProps {
  application: {
    id: string
    whyJoin: string
    interests: string[]
    expectations: string
    status: string
    createdAt: Date
    user: {
      id: string
      name: string | null
      email: string | null
      image: string | null
      tiktokUsername: string | null
      tiktokFollowerCount: number | null
      age: number | null
      location: string | null
      occupation: string | null
      bio: string | null
      createdAt: Date
    }
  }
}

export default function ApplicationReviewCard({ application }: ApplicationReviewProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [score, setScore] = useState(5)
  const [notes, setNotes] = useState('')
  const [showDetails, setShowDetails] = useState(false)

  async function handleReview(status: 'APPROVED' | 'REJECTED' | 'WAITLISTED') {
    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/applications/${application.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          reviewNotes: notes,
          score,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to review application')
      }

      toast.success(`Application ${status.toLowerCase()}!`)
      window.location.reload()
    } catch (error) {
      toast.error('Failed to review application')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="p-6">
        {/* User Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            {application.user.image ? (
              <img
                src={application.user.image}
                alt={application.user.name || 'User'}
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {application.user.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {application.user.name || 'Anonymous User'}
              </h3>
              <p className="text-sm text-gray-600">{application.user.email}</p>
              {application.user.tiktokUsername && (
                <p className="text-sm text-gray-500">
                  @{application.user.tiktokUsername}
                  {application.user.tiktokFollowerCount && (
                    <span className="ml-2">
                      ({application.user.tiktokFollowerCount.toLocaleString()} followers)
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
              {application.status}
            </span>
            <p className="text-xs text-gray-500 mt-1">
              Submitted {new Date(application.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* User Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs text-gray-500">Age</p>
            <p className="font-medium">{application.user.age || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Location</p>
            <p className="font-medium">{application.user.location || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Occupation</p>
            <p className="font-medium">{application.user.occupation || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Member Since</p>
            <p className="font-medium">
              {new Date(application.user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Bio */}
        {application.user.bio && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Bio</h4>
            <p className="text-gray-600">{application.user.bio}</p>
          </div>
        )}

        {/* Application Questions */}
        <div className="space-y-4 mb-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Why do you want to join?
            </h4>
            <p className="text-gray-600 bg-gray-50 p-3 rounded">
              {application.whyJoin}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Interests</h4>
            <div className="flex flex-wrap gap-2">
              {application.interests.map((interest, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              What are your expectations?
            </h4>
            <p className="text-gray-600 bg-gray-50 p-3 rounded">
              {application.expectations}
            </p>
          </div>
        </div>

        {/* Review Section */}
        <div className="border-t pt-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Score (1-10)
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={score}
                onChange={(e) => setScore(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center mt-1">
                <span className="text-2xl font-bold text-purple-600">{score}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Add your notes (optional)"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => handleReview('APPROVED')}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              ✓ Approve
            </button>
            <button
              onClick={() => handleReview('WAITLISTED')}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              ⏸ Waitlist
            </button>
            <button
              onClick={() => handleReview('REJECTED')}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              ✗ Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
