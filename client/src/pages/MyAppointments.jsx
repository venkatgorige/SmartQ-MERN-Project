import React, { useEffect, useState } from 'react';
import { CalendarDays, RefreshCw, XCircle, User, Clock } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const MyAppointments = () => {
    const { user } = useAuth();
    const isStaff = user?.role === 'Staff';

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [cancelling, setCancelling] = useState('');
    const [rescheduling, setRescheduling] = useState('');
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');

    const loadAppointments = async () => {
        try {
            setLoading(true);
            setError('');

            const endpoint = isStaff
                ? '/appointments/staff'
                : '/appointments/my';

            const response = await api.get(endpoint);
            setAppointments(response.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load appointments.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, [isStaff]);

    const cancelAppointment = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

        try {
            setCancelling(id);
            setError('');
            setMessage('');

            const response = await api.put(`/appointments/${id}/cancel`);

            setMessage(response.data.message || 'Appointment cancelled successfully.');
            await loadAppointments();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to cancel appointment.');
        } finally {
            setCancelling('');
        }
    };

    const saveReschedule = async (id) => {
        if (!newDate || !newTime) {
            setError('Please select a new date and time.');
            return;
        }

        try {
            setRescheduling(id);
            setError('');
            setMessage('');

            const response = await api.put(`/appointments/${id}/reschedule`, {
                appointmentDate: newDate,
                timeSlot: newTime
            });

            setMessage(response.data.message || 'Appointment rescheduled successfully.');
            setRescheduling('');
            setNewDate('');
            setNewTime('');
            await loadAppointments();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to reschedule appointment.');
            setRescheduling('');
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Booked':
            case 'Confirmed':
                return 'bg-blue-500/20 text-blue-300';
            case 'Completed':
                return 'bg-green-500/20 text-green-300';
            case 'Cancelled':
                return 'bg-red-500/20 text-red-300';
            case 'No-Show':
                return 'bg-yellow-500/20 text-yellow-300';
            default:
                return 'bg-slate-500/20 text-slate-300';
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // Correctly format appointment time ranges.
    const formatTimeSlot = (timeSlot) => {
        if (!timeSlot) return 'Not available';

        const parts = timeSlot.split(/\s+-\s+/);

        if (parts.length !== 2) return timeSlot;

        const formatTime = (time) => {
            const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

            if (!match) return time.trim();

            const hour = Number(match[1]);
            const minute = match[2];
            const period = match[3].toUpperCase();

            return `${hour}:${minute} ${period}`;
        };

        return `${formatTime(parts[0])} - ${formatTime(parts[1])}`;
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-6">

                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white">
                            {isStaff ? 'Staff Appointments' : 'My Appointments'}
                        </h1>
                        <p className="text-slate-400 mt-2">
                            {isStaff
                                ? 'View appointments assigned to your services.'
                                : 'View and manage your booked appointments.'}
                        </p>
                    </div>

                    <button
                        onClick={loadAppointments}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500 text-red-300 p-4 rounded-lg">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="bg-green-500/10 border border-green-500 text-green-300 p-4 rounded-lg">
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="text-center text-slate-300 py-12">
                        Loading appointments...
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-10 text-center">
                        <CalendarDays size={45} className="mx-auto text-slate-500 mb-4" />
                        <h2 className="text-xl font-semibold text-white">
                            No Appointments Found
                        </h2>
                        <p className="text-slate-400 mt-2">
                            {isStaff
                                ? 'No appointments are currently assigned to your services.'
                                : 'Your booked appointments will appear here.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {appointments.map((appointment) => (
                            <div
                                key={appointment._id}
                                className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4"
                            >
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <h2 className="text-xl font-bold text-white">
                                            {appointment.service?.name || 'Appointment'}
                                        </h2>
                                        <p className="text-slate-400 text-sm mt-1">
                                            {appointment.organization?.name || 'Organization'}
                                        </p>
                                    </div>

                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(appointment.status)}`}>
                                        {appointment.status || 'Pending'}
                                    </span>
                                </div>

                                {isStaff && (
                                    <p className="text-slate-300 text-sm flex items-center gap-2">
                                        <User size={16} />
                                        Customer: {appointment.customer?.name || 'Customer'}
                                    </p>
                                )}

                                <div className="space-y-2 text-sm">
                                    <p className="text-slate-300">
                                        <span className="text-slate-500">Branch: </span>
                                        {appointment.branch?.name || 'Not available'}
                                    </p>

                                    <p className="text-slate-300">
                                        <span className="text-slate-500">Department: </span>
                                        {appointment.department?.name || 'Not available'}
                                    </p>

                                    <p className="text-slate-300">
                                        <span className="text-slate-500">Date: </span>
                                        {formatDate(appointment.appointmentDate)}
                                    </p>

                                    <p className="text-slate-300">
                                        <span className="text-slate-500">Time: </span>
                                        {formatTimeSlot(appointment.timeSlot)}
                                    </p>
                                </div>

                                {!isStaff &&
                                    !['Completed', 'Cancelled', 'No-Show'].includes(appointment.status) && (
                                        <div className="space-y-3 border-t border-slate-700 pt-4">
                                            {rescheduling === appointment._id ? (
                                                <>
                                                    <label className="block text-sm text-slate-300">
                                                        New Appointment Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        min={today}
                                                        value={newDate}
                                                        onChange={(e) => setNewDate(e.target.value)}
                                                        className="w-full p-3 rounded-lg bg-slate-900 border border-slate-600 text-white"
                                                    />

                                                    <label className="block text-sm text-slate-300">
                                                        New Time Slot
                                                    </label>
                                                    <select
                                                        value={newTime}
                                                        onChange={(e) => setNewTime(e.target.value)}
                                                        className="w-full p-3 rounded-lg bg-slate-900 border border-slate-600 text-white"
                                                    >
                                                        <option value="">Select time</option>
                                                        {Array.from({ length: 18 }, (_, i) => {
                                                            const hour = 9 + Math.floor(i / 2);
                                                            const minute = i % 2 === 0 ? '00' : '30';
                                                            const start = new Date();
                                                            start.setHours(hour, Number(minute), 0, 0);

                                                            const end = new Date(start);
                                                            end.setMinutes(end.getMinutes() + 30);

                                                            const format = (date) =>
                                                                date.toLocaleTimeString('en-US', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                });

                                                            return (
                                                                <option key={i} value={`${format(start)} - ${format(end)}`}>
                                                                    {format(start)} - {format(end)}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>

                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => saveReschedule(appointment._id)}
                                                            disabled={!!rescheduling && rescheduling !== appointment._id}
                                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg disabled:opacity-50"
                                                        >
                                                            Save Reschedule
                                                        </button>

                                                        <button
                                                            onClick={() => {
                                                                setRescheduling('');
                                                                setNewDate('');
                                                                setNewTime('');
                                                                setError('');
                                                            }}
                                                            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 rounded-lg"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => {
                                                        setRescheduling(appointment._id);
                                                        setError('');
                                                        setMessage('');
                                                    }}
                                                    className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg"
                                                >
                                                    <Clock size={18} />
                                                    Reschedule Appointment
                                                </button>
                                            )}

                                            <button
                                                onClick={() => cancelAppointment(appointment._id)}
                                                disabled={cancelling === appointment._id}
                                                className="w-full flex justify-center items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2.5 rounded-lg"
                                            >
                                                <XCircle size={18} />
                                                {cancelling === appointment._id
                                                    ? 'Cancelling...'
                                                    : 'Cancel Appointment'}
                                            </button>
                                        </div>
                                    )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyAppointments;