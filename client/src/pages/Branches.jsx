import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const Branches = () => {
    const [branches, setBranches] = useState([]);
    const [form, setForm] = useState({
        name: '',
        address: '',
        phone: ''
    });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchBranches = async () => {
        try {
            const response = await api.get('/branches');
            setBranches(response.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load branches');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBranches();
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
            const response = await api.post('/branches', form);

            setMessage(response.data.message);
            setForm({ name: '', address: '', phone: '' });

            fetchBranches();
        } catch (err) {
            setError(err.response?.data?.message || 'Branch creation failed');
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">Branches</h1>
                    <p className="mt-2 text-gray-400">
                        Create and manage your organization branches.
                    </p>
                </div>

                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">
                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Create New Branch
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
                            <label className="mb-2 block text-gray-300">Branch Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter branch name"
                                required
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">Address</label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Enter branch address"
                                required
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-gray-300">Phone</label>
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                className="w-full rounded-lg border border-gray-600 bg-slate-900 p-3 text-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Create Branch
                        </button>
                    </form>
                </div>

                <div className="rounded-xl border border-gray-700 bg-slate-800 p-6">
                    <h2 className="mb-5 text-xl font-semibold text-white">
                        Your Branches
                    </h2>

                    {loading ? (
                        <p className="text-gray-400">Loading branches...</p>
                    ) : branches.length === 0 ? (
                        <p className="text-gray-400">No branches created yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {branches.map((branch) => (
                                <div
                                    key={branch._id}
                                    className="rounded-lg border border-gray-700 p-4"
                                >
                                    <h3 className="text-lg font-semibold text-white">
                                        {branch.name}
                                    </h3>
                                    <p className="mt-2 text-gray-400">{branch.address}</p>
                                    <p className="mt-1 text-gray-400">
                                        Phone: {branch.phone || 'Not provided'}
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

export default Branches;