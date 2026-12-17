import mongoose from 'mongoose';

const QueueSettingsSchema = new mongoose.Schema(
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
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        },
        maxQueueLimit: {
            type: Number,
            default: 100
        },
        averageServiceTime: {
            type: Number,
            default: 10
        },
        isQueueOpen: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model('QueueSettings', QueueSettingsSchema);