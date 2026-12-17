import mongoose from 'mongoose';

const QueueTokenSchema = new mongoose.Schema(
    {
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization',
            required: true
        },
        branch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch',
            required: true
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true
        },
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        tokenNumber: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['Waiting', 'Called', 'Serving', 'Completed', 'Skipped', 'No-Show', 'Cancelled'],
            default: 'Waiting'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        calledAt: Date,
        completedAt: Date
    },
    {
        timestamps: true
    }
);

export default mongoose.model('QueueToken', QueueTokenSchema);