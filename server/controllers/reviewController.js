import Review from '../models/Review.js';

// Create Review
export const createReview = async (req, res, next) => {
    try {
        const { organization, service, rating, comment } = req.body;

        if (!organization || !rating) {
            res.status(400);
            throw new Error('Please provide organization and rating');
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            res.status(400);
            throw new Error('Rating must be between 1 and 5');
        }

        const review = await Review.create({
            customer: req.user._id,
            organization,
            service,
            rating,
            comment
        });

        res.status(201).json({
            success: true,
            message: 'Review submitted successfully',
            data: review
        });
    } catch (error) {
        next(error);
    }
};

// Get Organization Reviews
export const getOrganizationReviews = async (req, res, next) => {
    try {
        const reviews = await Review.find({
            organization: req.params.organizationId
        })
            .populate('customer', 'name')
            .populate('service', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        next(error);
    }
};