import mongoose from 'mongoose';

const CounterSchema = new mongoose.Schema(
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
        name: {
            type: String,
            required: true
        },
        counterNumber: {
            type: Number,
            required: true
        },
        assignedStaff: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Staff'
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model('Counter', CounterSchema);