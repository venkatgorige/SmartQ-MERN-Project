import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const getId = (value) => {
    if (!value) return '';
    return String(value._id || value);
};

const Staff = () => {
    const [branches, setBranches] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [services, setServices] = useState([]);
    const [staffList, setStaffList] = useState([]);

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        branch: '',
        department: '',
        designation: '',
        assignedServices: []
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Fetch all required data
    const fetchData = async () => {
        try {
            const [
                branchRes,
                departmentRes,
                serviceRes,
                staffRes
            ] = await Promise.all([
                api.get('/branches'),
                api.get('/departments'),
                api.get('/services'),
                api.get('/staff')
            ]);

            setBranches(branchRes.data.data || []);
            setDepartments(departmentRes.data.data || []);
            setServices(serviceRes.data.data || []);
            setStaffList(staffRes.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load staff data.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter departments using selected branch
    const filteredDepartments = departments.filter(
        (department) =>
            getId(department.branch) === getId(form.branch)
    );

    // Filter services using selected branch and department
    const filteredServices = services.filter(
        (service) =>
            getId(service.branch) === getId(form.branch) &&
            getId(service.department) === getId(form.department)
    );

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,

            ...(name === 'branch'
                ? {
                    department: '',
                    assignedServices: []
                }
                : {}),

            ...(name === 'department'
                ? {
                    assignedServices: []
                }
                : {})
        }));
    };

    // Handle service selection
    const handleServiceChange = (e) => {
        const { value, checked } = e.target;

        setForm((previous) => ({
            ...previous,

            assignedServices: checked
                ? [...previous.assignedServices, value]
                : previous.assignedServices.filter(
                    (id) => id !== value
                )
        }));
    };

    // Create staff account and profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');
        setSubmitting(true);

        try {
            // Step 1: Create staff user account
            const userResponse = await api.post('/staff/register', {
                name: form.name,
                email: form.email,
                password: form.password,
                phone: form.phone
            });

            const staffUserId = userResponse.data.data._id;

            // Step 2: Create staff profile
            const staffResponse = await api.post('/staff', {
                user: staffUserId,
                branch: form.branch,
                department: form.department,
                designation: form.designation,
                assignedServices: form.assignedServices
            });

            setMessage(
                staffResponse.data.message ||
                'Staff created successfully!'
            );

            setForm({
                name: '',
                email: '',
                password: '',
                phone: '',
                branch: '',
                department: '',
                designation: '',
                assignedServices: []
            });

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Staff creation failed. Please check the details.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">

                {/* Page Heading */}
                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Staff Management
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Create staff accounts and assign their responsibilities.
                    </p>
                </div>

                {/* Create Staff Form */}
                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Create New Staff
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

                        {/* Staff Account Details */}
                        <h3 className="font-semibold text-indigo-300">
                            Staff Account Details
                        </h3>

                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Staff Name"
                            required
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        />

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="Staff Email"
                            required
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        />

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Password (minimum 8 characters)"
                            minLength={8}
                            required
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        />

                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="Phone Number"
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        />

                        {/* Staff Assignment Details */}
                        <h3 className="pt-4 font-semibold text-indigo-300">
                            Staff Assignment Details
                        </h3>

                        {/* Branch Dropdown */}
                        <select
                            name="branch"
                            value={form.branch}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        >
                            <option value="">Select Branch</option>

                            {branches.map((branch) => (
                                <option
                                    key={branch._id}
                                    value={branch._id}
                                >
                                    {branch.name}
                                </option>
                            ))}
                        </select>

                        {/* Department Dropdown */}
                        <select
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                            required
                            disabled={!form.branch}
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="">
                                {!form.branch
                                    ? 'Select Branch First'
                                    : filteredDepartments.length === 0
                                        ? 'No Departments Available'
                                        : 'Select Department'}
                            </option>

                            {filteredDepartments.map((department) => (
                                <option
                                    key={department._id}
                                    value={department._id}
                                >
                                    {department.name}
                                </option>
                            ))}
                        </select>

                        {/* Designation */}
                        <input
                            name="designation"
                            value={form.designation}
                            onChange={handleChange}
                            placeholder="Designation (e.g. Service Executive)"
                            className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                        />

                        {/* Assigned Services */}
                        <div>
                            <label className="mb-3 block text-gray-300">
                                Assign Services
                            </label>

                            {!form.department ? (
                                <p className="text-sm text-gray-400">
                                    Select a branch and department first.
                                </p>
                            ) : filteredServices.length === 0 ? (
                                <p className="text-sm text-gray-400">
                                    No services available for this department.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {filteredServices.map((service) => (
                                        <label
                                            key={service._id}
                                            className="flex items-center gap-3 rounded-lg bg-slate-900 p-3 text-gray-300"
                                        >
                                            <input
                                                type="checkbox"
                                                value={service._id}
                                                checked={form.assignedServices.includes(
                                                    service._id
                                                )}
                                                onChange={handleServiceChange}
                                                className="h-4 w-4"
                                            />

                                            {service.name}
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={
                                submitting ||
                                loading ||
                                filteredDepartments.length === 0
                            }
                            className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? 'Creating Staff...'
                                : 'Create Staff'}
                        </button>

                    </form>
                </div>

                {/* Staff Members List */}
                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Staff Members
                    </h2>

                    {loading ? (
                        <p className="text-gray-400">
                            Loading staff...
                        </p>
                    ) : staffList.length === 0 ? (
                        <p className="text-gray-400">
                            No staff members found.
                        </p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">

                            {staffList.map((staff) => (
                                <div
                                    key={staff._id}
                                    className="rounded-lg border border-gray-700 bg-slate-900 p-5"
                                >
                                    <h3 className="text-lg font-semibold text-white">
                                        {staff.user?.name || 'Unknown'}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-400">
                                        {staff.user?.email}
                                    </p>

                                    <div className="mt-4 space-y-2 text-sm text-gray-300">

                                        <p>
                                            Branch: {staff.branch?.name || 'N/A'}
                                        </p>

                                        <p>
                                            Department: {staff.department?.name || 'N/A'}
                                        </p>

                                        <p>
                                            Designation: {staff.designation || 'N/A'}
                                        </p>

                                        <p>
                                            Services: {
                                                staff.assignedServices?.map(
                                                    (service) => service.name
                                                ).join(', ') || 'None'
                                            }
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

export default Staff;