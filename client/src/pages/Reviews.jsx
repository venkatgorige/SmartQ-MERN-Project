import React, { useEffect, useState } from 'react';
import { Star, Send, RefreshCw } from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const Reviews = () => {
    const [organizations, setOrganizations] = useState([]);
    const [organizationId, setOrganizationId] = useState('');
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const loadOrganizations = async () => {
            try {
                const response = await api.get('/organizations');
                const data = response.data?.data;

                const list = Array.isArray(data)
                    ? data
                    : data?.organizations || [];

                const approved = list.filter(
                    (org) => org.status === 'Approved'
                );

                setOrganizations(approved);

                if (approved.length > 0) {
                    setOrganizationId(approved[0]._id);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load organizations.'
                );
            }
        };

        loadOrganizations();
    }, []);

    const fetchReviews = async () => {
        if (!organizationId) return;

        try {
            setLoading(true);
            setError('');

            const response = await api.get(
                `/reviews/organization/${organizationId}`
            );

            const data = response.data?.data;
            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load reviews.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [organizationId]);

    const submitReview = async (e) => {
        e.preventDefault();

        if (!organizationId) {
            setError('Please select an organization.');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setMessage('');

            await api.post('/reviews', {
                organization: organizationId,
                rating,
                comment
            });

            setMessage('Review submitted successfully!');
            setComment('');
            setRating(5);

            await fetchReviews();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to submit review.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Customer Reviews
                    </h1>
                    <p className="text-slate-400 mt-1">
                        Share your experience and view customer feedback.
                    </p>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-700 bg-red-900/30 p-3 text-red-300">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="rounded-lg border border-green-700 bg-green-900/30 p-3 text-green-300">
                        {message}
                    </div>
                )}

                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                    <label className="block text-sm text-slate-300 mb-2">
                        Select Organization
                    </label>

                    <select
                        value={organizationId}
                        onChange={(e) => setOrganizationId(e.target.value)}
                        className="w-full rounded-lg border border-slate-600 bg-slate-900 p-3 text-white"
                    >
                        <option value="">Select Organization</option>

                        {organizations.map((org) => (
                            <option key={org._id} value={org._id}>
                                {org.name}
                            </option>
                        ))}
                    </select>
                </div>

                <form
                    onSubmit={submitReview}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-6 space-y-4"
                >
                    <h2 className="text-lg font-semibold text-white">
                        Write a Review
                    </h2>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">
                            Your Rating
                        </label>

                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRating(value)}
                                    aria-label={`${value} star rating`}
                                    className="p-1"
                                >
                                    <Star
                                        size={28}
                                        fill={value <= rating ? 'currentColor' : 'none'}
                                        className={
                                            value <= rating
                                                ? 'text-yellow-400'
                                                : 'text-slate-500'
                                        }
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">
                            Comment
                        </label>

                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows="4"
                            placeholder="Write your experience..."
                            className="w-full rounded-lg border border-slate-600 bg-slate-900 p-3 text-white placeholder-slate-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !organizationId}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                        <Send size={17} />
                        {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                </form>

                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">
                        Customer Feedback
                    </h2>

                    <button
                        onClick={fetchReviews}
                        disabled={!organizationId || loading}
                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-slate-400">
                        Loading reviews...
                    </p>
                ) : reviews.length === 0 ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center text-slate-400">
                        No reviews available yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <div
                                key={review._id}
                                className="rounded-xl border border-slate-700 bg-slate-800 p-5"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-semibold text-white">
                                        {review.customer?.name || 'Customer'}
                                    </h3>

                                    <div className="flex items-center gap-1 text-yellow-400">
                                        <Star size={16} fill="currentColor" />
                                        <span>{review.rating}/5</span>
                                    </div>
                                </div>

                                {review.service?.name && (
                                    <p className="mt-2 text-sm text-blue-400">
                                        {review.service.name}
                                    </p>
                                )}

                                <p className="mt-3 text-slate-300">
                                    {review.comment || 'No comment provided.'}
                                </p>

                                {review.createdAt && (
                                    <p className="mt-3 text-xs text-slate-500">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default Reviews;