import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/notifications/my');

            const result = response.data?.data;

            setNotifications(
                Array.isArray(result)
                    ? result
                    : Array.isArray(result?.notifications)
                        ? result.notifications
                        : Array.isArray(response.data?.notifications)
                            ? response.data.notifications
                            : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load notifications.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setMessage('Notification marked as read.');
            fetchNotifications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update notification.'
            );
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setMessage('All notifications marked as read.');
            fetchNotifications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update notifications.'
            );
        }
    };

    const unreadCount = notifications.filter(
        (item) => !item.isRead
    ).length;

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Notifications
                        </h1>
                        <p className="text-slate-400 mt-1">
                            View your latest SmartQ notifications.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={fetchNotifications}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700 text-white hover:bg-slate-600"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50"
                        >
                            <CheckCheck size={16} />
                            Read All
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                    <p className="text-slate-400 text-sm">
                        Unread Notifications
                    </p>
                    <p className="text-3xl font-bold text-white mt-2">
                        {unreadCount}
                    </p>
                </div>

                {message && (
                    <div className="rounded-lg bg-green-900/30 border border-green-700 p-3 text-green-300">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="rounded-lg bg-red-900/30 border border-red-700 p-3 text-red-300">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="text-center text-slate-400 py-10">
                        Loading notifications...
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
                        <Bell size={40} className="mx-auto text-slate-500 mb-3" />
                        <h2 className="text-lg font-semibold text-white">
                            No Notifications
                        </h2>
                        <p className="text-slate-400 mt-2">
                            You don't have any notifications yet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((item) => (
                            <div
                                key={item._id}
                                className={`rounded-xl border p-5 ${item.isRead
                                        ? 'border-slate-700 bg-slate-800'
                                        : 'border-blue-500/50 bg-blue-900/20'
                                    }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

                                    <div className="flex gap-3">
                                        <Bell
                                            size={22}
                                            className="text-blue-400 mt-1 shrink-0"
                                        />

                                        <div>
                                            <h3 className="font-semibold text-white">
                                                {item.title || item.type || 'SmartQ Notification'}
                                            </h3>

                                            <p className="text-slate-300 mt-1">
                                                {item.message || 'You have a new notification.'}
                                            </p>

                                            {item.createdAt && (
                                                <p className="text-xs text-slate-500 mt-3">
                                                    {new Date(item.createdAt).toLocaleString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {!item.isRead && (
                                        <button
                                            onClick={() => markAsRead(item._id)}
                                            className="text-sm text-blue-400 hover:text-blue-300 whitespace-nowrap"
                                        >
                                            Mark as Read
                                        </button>
                                    )}

                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default Notifications;