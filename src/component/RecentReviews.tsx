import ReviewCard from '../card/ReviewCard'
import { useStats } from '../service/helper'
import { useNavigate } from 'react-router-dom'

export default function RecentReviews() {
  const navigate = useNavigate()
  const { recentReviews } = useStats()

  return (
    <section aria-labelledby="recent-reviews-heading" className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id="recent-reviews-heading" className="text-lg font-semibold text-gray-900">
          Recent reviews
        </h2>

        <button
          type="button"
          onClick={() => navigate('/dashboard/review')}
          className="shrink-0 text-sm font-medium text-green-700 transition hover:text-green-800 focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
        >
          View All
        </button>
      </div>

      {recentReviews.length > 0 ? (
        <div className="space-y-4">
          {recentReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={{
                customer: review.name,
                rating: review.stars,
                review: review.review,
              }}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-gray-50 px-5 py-8 text-center text-sm text-gray-500">
          No recent reviews found.
        </p>
      )}
    </section>
  )
}
