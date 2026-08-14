import { useEffect, useState, useCallback } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { StarRating, Button, Alert, Spinner } from '../ui';
import { MessageSquare } from 'lucide-react';

/**
 * Reusable reviews block for a Product or Entrepreneur.
 * Fetches approved reviews + the current user's eligibility, and renders a
 * gated submission form (only after a completed order/service).
 */
export default function ReviewsSection({ targetType, targetId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [reason, setReason] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/api/reviews/${targetId}`);
      setReviews(data || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
    if (user) {
      try {
        const { data } = await api.get(`/api/reviews/can/${targetType}/${targetId}`);
        setEligible(!!data.eligible);
        setReason(data.reason || null);
      } catch {
        setEligible(false);
      }
    }
  }, [targetType, targetId, user]);

  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (rating < 1) return setFeedback({ variant: 'error', message: 'Please select a star rating.' });
    if (!comment.trim()) return setFeedback({ variant: 'error', message: 'Please write a short review.' });
    setSubmitting(true);
    try {
      await api.post('/api/reviews', { targetType, targetId, rating, comment });
      setFeedback({ variant: 'success', message: 'Thanks! Your review has been posted.' });
      setRating(0);
      setComment('');
      setEligible(false);
      load();
    } catch (err) {
      setFeedback({ variant: 'error', message: err.friendlyMessage || 'Could not submit review.' });
    } finally {
      setSubmitting(false);
    }
  };

  const [reviewPage, setReviewPage] = useState(1);
  const reviewsPerPage = 5;
  const paginatedReviews = reviews.slice(0, reviewPage * reviewsPerPage);

  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="glass-panel rounded-2xl p-6 mt-8">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-400" /> Customer Reviews
        </h3>
        {avg && (
          <div className="flex items-center gap-2">
            <StarRating value={Number(avg)} size="sm" />
            <span className="text-sm font-bold text-white">{avg}</span>
            <span className="text-xs text-slate-400">({reviews.length})</span>
          </div>
        )}
      </div>

      {/* Submission */}
      {user && eligible && (
        <form onSubmit={submit} className="mb-6 p-4 rounded-xl bg-white/[0.03] border border-white/10">
          <p className="text-sm font-semibold text-white mb-2">Write a review</p>
          <StarRating value={rating} onChange={setRating} readOnly={false} className="mb-3" />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Share your experience…"
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
          />
          {feedback && <Alert variant={feedback.variant} message={feedback.message} className="mt-3" />}
          <div className="mt-3">
            <Button type="submit" loading={submitting}>Submit Review</Button>
          </div>
        </form>
      )}
      {user && !eligible && reason === 'already-reviewed' && (
        <Alert variant="info" message="You've already reviewed this. Thank you!" className="mb-6" />
      )}
      {user && !eligible && reason === 'no-completed-order' && (
        <Alert variant="info" message="You can leave a review after a completed order or service." className="mb-6" />
      )}
      {!user && (
        <Alert variant="info" message="Log in and complete an order to leave a review." className="mb-6" />
      )}
      {feedback && !eligible && <Alert variant={feedback.variant} message={feedback.message} className="mb-6" />}

      {/* List */}
      {loading ? (
        <Spinner />
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">No reviews yet — be the first once you've purchased.</p>
      ) : (
        <div className="space-y-4">
          {paginatedReviews.map((r) => (
            <div key={r._id} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-white">{r.user?.fullName || 'Verified Buyer'}</span>
                <StarRating value={r.rating} size="sm" />
              </div>
              <p className="text-sm text-slate-300">{r.comment}</p>
              <span className="text-xs text-slate-500 mt-2 block">
                {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
              </span>
            </div>
          ))}
          {paginatedReviews.length < reviews.length && (
            <div className="pt-4 text-center">
              <button
                onClick={() => setReviewPage(p => p + 1)}
                className="px-6 py-2 bg-white/[0.05] hover:bg-white/[0.1] text-purple-300 border border-white/10 rounded-xl text-xs font-bold transition-colors"
              >
                Load More Reviews ({reviews.length - paginatedReviews.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
