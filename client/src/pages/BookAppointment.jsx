import React, { useEffect, useState } from 'react';
import { CalendarCheck, RefreshCw } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const BookAppointment = () => {
    const [organizations, setOrganizations] = useState([]);
    const [branches, setBranches] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [services, setServices] = useState([]);

    const [organization, setOrganization] = useState('');
    const [branch, setBranch] = useState('');
    const [department, setDepartment] = useState('');
    const [service, setService] = useState('');
    const [appointmentDate, setAppointmentDate] = useState('');
    const [startTime, setStartTime] = useState('');

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const today = new Date().toLocaleDateString('en-CA');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            const [orgRes, branchRes, deptRes, serviceRes] =
                await Promise.all([
                    api.get('/organizations'),
                    api.get('/branches'),
                    api.get('/departments'),
                    api.get('/services')
                ]);

            setOrganizations(
                (orgRes.data.data || []).filter(
                    item => item.status === 'Approved'
                )
            );

            setBranches(branchRes.data.data || []);
            setDepartments(deptRes.data.data || []);
            setServices(serviceRes.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load appointment details.'
            );
        } finally {
            setLoading(false);
        }
    };

    const selectedBranches = branches.filter(
        item =>
            String(item.organization?._id || item.organization) === organization
    );

    const selectedDepartments = departments.filter(
        item =>
            String(item.organization?._id || item.organization) === organization &&
            String(item.branch?._id || item.branch) === branch
    );

    const selectedServices = services.filter(
        item =>
            String(item.organization?._id || item.organization) === organization &&
            String(item.branch?._id || item.branch) === branch &&
            String(item.department?._id || item.department) === department &&
            item.serviceType === 'Appointment'
    );

    const handleBooking = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (
            !organization ||
            !branch ||
            !department ||
            !service ||
            !appointmentDate ||
            !startTime
        ) {
            setError('Please fill all appointment details.');
            return;
        }

        const [hours, minutes] = startTime.split(':').map(Number);

        const endTotal = hours * 60 + minutes + 30;
        const endHours = Math.floor(endTotal / 60);
        const endMinutes = endTotal % 60;

        const formatTime = (h, m) => {
            const period = h >= 12 ? 'PM' : 'AM';
            const displayHour = h % 12 || 12;

            return `${displayHour}:${String(m).padStart(2, '0')} ${period}`;
        };

        const timeSlot =
            `${formatTime(hours, minutes)} - ${formatTime(endHours, endMinutes)}`;

        try {
            setBooking(true);

            const response = await api.post('/appointments/book', {
                organization,
                branch,
                department,
                service,
                appointmentDate,
                timeSlot
            });

            setSuccess(
                response.data.message || 'Appointment booked successfully!'
            );

            setAppointmentDate('');
            setStartTime('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to book appointment.'
            );
        } finally {
            setBooking(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-3xl mx-auto space-y-6">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Book Appointment
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Select your organization, service and preferred appointment time.
                    </p>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">

                    {loading ? (
                        <p className="text-center text-slate-300 py-8">
                            Loading appointment details...
                        </p>
                    ) : (
                        <form onSubmit={handleBooking} className="space-y-5">

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Organization
                                </label>

                                <select
                                    value={organization}
                                    onChange={e => {
                                        setOrganization(e.target.value);
                                        setBranch('');
                                        setDepartment('');
                                        setService('');
                                    }}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white"
                                >
                                    <option value="">Select Organization</option>

                                    {organizations.map(item => (
                                        <option key={item._id} value={item._id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Branch
                                </label>

                                <select
                                    value={branch}
                                    onChange={e => {
                                        setBranch(e.target.value);
                                        setDepartment('');
                                        setService('');
                                    }}
                                    disabled={!organization}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white disabled:opacity-50"
                                >
                                    <option value="">Select Branch</option>

                                    {selectedBranches.map(item => (
                                        <option key={item._id} value={item._id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Department
                                </label>

                                <select
                                    value={department}
                                    onChange={e => {
                                        setDepartment(e.target.value);
                                        setService('');
                                    }}
                                    disabled={!branch}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white disabled:opacity-50"
                                >
                                    <option value="">Select Department</option>

                                    {selectedDepartments.map(item => (
                                        <option key={item._id} value={item._id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Appointment Service
                                </label>

                                <select
                                    value={service}
                                    onChange={e => setService(e.target.value)}
                                    disabled={!department}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white disabled:opacity-50"
                                >
                                    <option value="">Select Service</option>

                                    {selectedServices.map(item => (
                                        <option key={item._id} value={item._id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Appointment Date
                                </label>

                                <input
                                    type="date"
                                    min={today}
                                    value={appointmentDate}
                                    onChange={e => setAppointmentDate(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-200 mb-2">
                                    Appointment Start Time
                                </label>

                                <select
                                    value={startTime}
                                    onChange={e => setStartTime(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white"
                                >
                                    <option value="">Select Start Time</option>

                                    {Array.from({ length: 18 }, (_, i) => {
                                        const total = 540 + i * 30;
                                        const h = Math.floor(total / 60);
                                        const m = total % 60;
                                        const period = h >= 12 ? 'PM' : 'AM';
                                        const label = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;

                                        return (
                                            <option
                                                key={i}
                                                value={`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`}
                                            >
                                                {label}
                                            </option>
                                        );
                                    })}
                                </select>

                                <p className="text-slate-400 text-sm mt-2">
                                    Each appointment is 30 minutes.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500 text-red-300 p-3 rounded-lg">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="bg-green-500/10 border border-green-500 text-green-300 p-3 rounded-lg">
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={booking}
                                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold p-3 rounded-lg"
                            >
                                <CalendarCheck size={20} />
                                {booking ? 'Booking...' : 'Book Appointment'}
                            </button>

                        </form>
                    )}
                </div>

                <button
                    onClick={loadData}
                    className="flex items-center gap-2 text-slate-400 hover:text-white"
                >
                    <RefreshCw size={16} />
                    Refresh Details
                </button>

            </div>
        </DashboardLayout>
    );
};

export default BookAppointment;