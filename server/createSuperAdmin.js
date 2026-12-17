import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';

dotenv.config();

const resetSuperAdminPassword = async () => {
    try {
        const newPassword = process.env.SUPERADMIN_NEW_PASSWORD;

        if (!newPassword || newPassword.length < 8) {
            throw new Error('Please provide a password with at least 8 characters');
        }

        await mongoose.connect(process.env.MONGO_URI);

        const admin = await User.findOne({
            role: 'SuperAdmin'
        });

        if (!admin) {
            throw new Error('SuperAdmin account not found');
        }

        admin.password = newPassword;
        await admin.save();

        console.log('SuperAdmin password updated successfully!');
        console.log('Email:', admin.email);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

resetSuperAdminPassword();
