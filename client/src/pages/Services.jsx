import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const Services = () => {
    const [branches, setBranches] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [services, setServices] = useState([]);

    const [form, setForm] = useState({
        branch: '',
        department: '',
        name: '',
        description: '',
        serviceType: 'Queue'
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const [branchResponse, departmentResponse, serviceResponse] =
                await Promise.all([
                    api.get('/branches'),
                    api.get('/departments'),
                    api.get('/services')
                ]);

            setBranches(branchResponse.data.data || []);
            setDepartments(departmentResponse.data.data || []);
            setServices(serviceResponse.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load services'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredDepartments = departments.filter(
        (department) => department.branch?._id === form.branch
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'branch' ? { department: '' } : {})
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        try {
            const response = await api.post('/services', form);

            setMessage(response.data.message || 'Service created successfully!');

            setForm({
                branch: '',
                department: '',
                name: '',
                description: '',
                serviceType: 'Queue'
            });

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Service creation failed'
            );
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Services
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Create and manage your organization services.
                    </p>
                </div>

                {/* Create Service Form */}
                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Create New Service
                    </h2>

                    {message && (
                        <p className="mb-4 rounded-lg bg-green-900 p-3 text-green-200">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="mb-4 rounded-lg bg-red-900 p-3 text-red-200">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div>
                            <label className="mb-2 block text-gray-300">
                                Select Branch
                            </label>

                            <select
                                name="branch"
                                value={form.branch}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            >
                                <option value="">Select Branch</option>

                                {branches.map((branch) => (
                                    <option key={branch._id} value={branch._id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">
                                Select Department
                            </label>

                            <select
                                name="department"
                                value={form.department}
                                onChange={handleChange}
                                required
                                disabled={!form.branch}
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white disabled:opacity-50"
                            >
                                <option value="">Select Department</option>

                                {filteredDepartments.map((department) => (
                                    <option
                                        key={department._id}
                                        value={department._id}
                                    >
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">
                                Service Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter service name"
                                required
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Enter service description"
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">
                                Service Type
                            </label>

                            <select
                                name="serviceType"
                                value={form.serviceType}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            >
                                <option value="Queue">Live Queue</option>
                                <option value="Appointment">Appointment</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Create Service
                        </button>

                    </form>
                </div>

                {/* Services List */}
                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Your Services
                    </h2>

                    {loading ? (
                        <p className="text-gray-400">
                            Loading services...
                        </p>
                    ) : services.length === 0 ? (
                        <p className="text-gray-400">
                            No services found. Create your first service.
                        </p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">

                            {services.map((service) => (
                                <div
                                    key={service._id}
                                    className="rounded-lg border border-gray-700 bg-slate-900 p-5"
                                >
                                    <h3 className="text-lg font-semibold text-white">
                                        {service.name}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-400">
                                        {service.description || 'No description'}
                                    </p>

                                    <div className="mt-4 space-y-2 text-sm text-gray-300">

                                        <p>
                                            <span className="font-semibold">
                                                Branch:
                                            </span>{' '}
                                            {service.branch?.name || 'N/A'}
                                        </p>

                                        <p>
                                            <span className="font-semibold">
                                                Department:
                                            </span>{' '}
                                            {service.department?.name || 'N/A'}
                                        </p>

                                        <p>
                                            <span className="font-semibold">
                                                Type:
                                            </span>{' '}
                                            <span className="rounded-full bg-indigo-900 px-3 py-1 text-indigo-200">
                                                {service.serviceType === 'Queue'
                                                    ? 'Live Queue'
                                                    : 'Appointment'}
                                            </span>
                                        </p>

                                    </div>
                                </div>
                            ))}

                        </div>
                    )}

                </div>

            </div>
        </DashboardLayout>
    );
};

export default Services;