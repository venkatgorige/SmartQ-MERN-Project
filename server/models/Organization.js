import mongoose from 'mongoose';

const OrganizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        },
        description: {
            type: String
        },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected', 'Suspended'],
            default: 'Pending'
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model('Organization', OrganizationSchema);