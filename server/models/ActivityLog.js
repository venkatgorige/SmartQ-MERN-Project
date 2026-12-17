import mongoose from 'mongoose';

const ActivityLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization'
        },
        branch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch'
        },
        action: {
            type: String,
            required: true
        },
        description: {
            type: String
        },
        targetType: {
            type: String
        },
        targetId: {
            type: mongoose.Schema.Types.ObjectId
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model('ActivityLog', ActivityLogSchema);