import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const Departments = () => {
    const [branches, setBranches] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [form, setForm] = useState({
        branch: '',
        name: '',
        description: ''
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const [branchResponse, departmentResponse] = await Promise.all([
                api.get('/branches'),
                api.get('/departments')
            ]);

            setBranches(branchResponse.data.data || []);
            setDepartments(departmentResponse.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load departments'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        try {
            const response = await api.post('/departments', form);

            setMessage(response.data.message);

            setForm({
                branch: '',
                name: '',
                description: ''
            });

            fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Department creation failed'
            );
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Departments
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Create and manage your organization departments.
                    </p>
                </div>

                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Create New Department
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
                                Department Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter department name"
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
                                placeholder="Enter department description"
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Create Department
                        </button>

                    </form>
                </div>

                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">

                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Your Departments
                    </h2>

                    {loading ? (
                        <p className="text-gray-400">
                            Loading departments...
                        </p>
                    ) : departments.length === 0 ? (
                        <p className="text-gray-400">
                            No departments created yet.
                        </p>
                    ) : (
                        <div className="space-y-4">

                            {departments.map((department) => (
                                <div
                                    key={department._id}
                                    className="rounded-lg border border-gray-700 p-4"
                                >
                                    <h3 className="text-lg font-semibold text-white">
                                        {department.name}
                                    </h3>

                                    <p className="mt-2 text-gray-400">
                                        Branch: {department.branch?.name || 'Unknown'}
                                    </p>

                                    <p className="mt-1 text-gray-400">
                                        {department.description || 'No description'}
                                    </p>
                                </div>
                            ))}

                        </div>
                    )}

                </div>

            </div>
        </DashboardLayout>
    );
};

export default Departments; 