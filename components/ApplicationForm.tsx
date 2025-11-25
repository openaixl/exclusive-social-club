'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

const INTEREST_OPTIONS = [
  'Networking',
  'Social Events',
  'Dining',
  'Travel',
  'Sports',
  'Arts & Culture',
  'Music',
  'Tech',
  'Fitness',
  'Entrepreneurship',
]

export default function ApplicationForm() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    whyJoin: '',
    interests: [] as string[],
    expectations: '',
  })

  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate
      if (formData.whyJoin.length < 50) {
        toast.error('Please provide at least 50 characters for "Why Join"')
        setIsSubmitting(false)
        return
      }

      if (formData.interests.length === 0) {
        toast.error('Please select at least one interest')
        setIsSubmitting(false)
        return
      }

      if (formData.expectations.length < 50) {
        toast.error('Please provide at least 50 characters for "Expectations"')
        setIsSubmitting(false)
        return
      }

      // Submit application
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to submit application')
      }

      toast.success('Application submitted!')

      // Redirect to payment
      const checkoutResponse = await fetch('/api/payments/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'APPLICATION_FEE' }),
      })

      if (!checkoutResponse.ok) {
        throw new Error('Failed to create payment session')
      }

      const { url } = await checkoutResponse.json()
      window.location.href = url
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit application')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Why Join */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Why do you want to join the Exclusive Social Club?
        </label>
        <textarea
          value={formData.whyJoin}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, whyJoin: e.target.value }))
          }
          rows={5}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Share your motivations and what makes you a great fit for our community..."
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.whyJoin.length} / 50 characters minimum
        </p>
      </div>

      {/* Interests */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What are your interests? (Select at least one)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {INTEREST_OPTIONS.map((interest) => (
            <button
              key={interest}
              type="button"
              onClick={() => toggleInterest(interest)}
              className={`px-4 py-2 rounded-lg border-2 transition ${
                formData.interests.includes(interest)
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      {/* Expectations */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What do you expect from the club?
        </label>
        <textarea
          value={formData.expectations}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, expectations: e.target.value }))
          }
          rows={5}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Describe what you hope to gain from being part of this community..."
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.expectations.length} / 50 characters minimum
        </p>
      </div>

      {/* Submit */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-[1.02]"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Application & Pay $25'}
        </button>
      </div>
    </form>
  )
}
