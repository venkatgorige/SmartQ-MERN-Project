import Notification from '../models/Notification.js';

const createNotification = async (user, title, message, type = 'General') => {
    try {
        return await Notification.create({
            user,
            title,
            message,
            type
        });
    } catch (error) {
        console.error('Notification creation failed:', error.message);
        return null;
    }
};

export default createNotification;