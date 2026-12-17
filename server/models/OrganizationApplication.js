import mongoose from 'mongoose';

const OrganizationApplicationSchema = new mongoose.Schema(
    {
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization',
            required: true
        },
        submittedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected'],
            default: 'Pending'
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reviewRemarks: {
            type: String
        },
        reviewedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model(
    'OrganizationApplication',
    OrganizationApplicationSchema
);