import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MessageSquare, Star, ThumbsUp } from 'lucide-react'
import { reviewAPI } from '../../services/review.service'
import { bengkelAPI } from '../../services/bengkel.service'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../ui/Toast'
import Button from '../ui/Button'
import RatingStars from '../ui/RatingStars'
import { formatRating, formatDate } from '../../utils/formatters'
import { getRatingDistribution } from '../../utils/helpers'

export default function ReviewSection({ bengkel, reviews: initialReviews, onUpdate }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [reviews, setReviews] = useState(initialReviews)
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) { addToast('Silakan login untuk memberikan review', 'warning'); return }
    setSubmitting(true)
    try {
      await reviewAPI.create(bengkel.id, form)
      addToast('Review berhasil dikirim!', 'success')
      setForm({ rating: 5, comment: '' })
      const [reviewRes, bengkelRes] = await Promise.all([
        reviewAPI.getByBengkel(bengkel.id),
        bengkelAPI.getById(bengkel.id),
      ])
      setReviews(reviewRes.data.data || [])
      onUpdate?.(bengkelRes.data.data)
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal mengirim review', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const ratingDistribution = getRatingDistribution(reviews)
  const totalReviews = reviews.length

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="bg-white dark:bg-slate-800/90 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-500" />
          Review & Rating
        </h2>
        <span className="text-sm text-slate-500">{totalReviews} review</span>
      </div>

      {totalReviews > 0 && (
        <div className="flex items-start gap-6 mb-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <div className="text-center">
            <div className="text-4xl font-extrabold font-heading text-slate-900 dark:text-white">
              {formatRating(bengkel.rating)}
            </div>
            <RatingStars rating={parseFloat(bengkel.rating || 0)} size="sm" showValue={false} />
            <p className="text-xs text-slate-500 mt-1">{totalReviews} review</p>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="text-slate-600 dark:text-slate-400 w-3">{star}</span>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${totalReviews > 0 ? (ratingDistribution[star - 1] / totalReviews) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 w-8 text-right">{ratingDistribution[star - 1]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {user && (
        <form onSubmit={handleSubmit} className="mb-6 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Tulis Review</h3>
          <div className="mb-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setForm({ ...form, rating: star })}
                  className="p-1 transition-all hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 transition-all ${
                      star <= form.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            placeholder="Bagikan pengalaman Anda di bengkel ini..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none mb-3"
          />
          <Button type="submit" variant="gradient" loading={submitting}>
            <ThumbsUp className="h-4 w-4" />
            Kirim Review
          </Button>
        </form>
      )}

      {!user && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-500/10 rounded-xl text-center">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <Link to="/login" className="font-semibold hover:underline">Masuk</Link> atau{' '}
            <Link to="/register" className="font-semibold hover:underline">Daftar</Link> untuk memberikan review
          </p>
        </div>
      )}

      {totalReviews === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Belum ada review</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="border-b border-slate-100 dark:border-slate-700/50 pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {review.user?.name?.[0] || '?'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {review.user?.name || 'Anonymous'}
                      </p>
                      <RatingStars rating={parseFloat(review.rating || 0)} size="sm" showValue={false} />
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {formatDate(review.created_at, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
