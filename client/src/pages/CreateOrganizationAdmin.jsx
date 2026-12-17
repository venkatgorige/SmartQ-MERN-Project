import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const CreateOrganizationAdmin = () => {
    const navigate = useNavigate();

    const [organizations, setOrganizations] = useState([]);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        organizationId: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const response = await api.get('/organizations');
                const data = response.data.data;
                setOrganizations(Array.isArray(data) ? data : data?.organizations || []);
            } catch (error) {
                setMessage(error.response?.data?.message || 'Failed to load organizations');
            } finally {
                setLoading(false);
            }
        };

        fetchOrganizations();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            await api.post('/super-admin/organization-admins', form);
            setMessage('Organization Admin created successfully!');
            setForm({
                name: '',
                email: '',
                password: '',
                phone: '',
                organizationId: ''
            });
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to create admin');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-3xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-2">
                    Create Organization Admin
                </h1>
                <p className="text-slate-400 mb-8">
                    Assign an administrator to an approved organization.
                </p>

                <form onSubmit={handleSubmit}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">

                    {message && (
                        <div className="p-3 rounded-lg bg-slate-700 text-white">
                            {message}
                        </div>
                    )}

                    <div>
                        <label className="block text-white mb-2">Admin Name</label>
                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            className="w-full p-3 rounded-lg bg-slate-900 text-white border border-slate-600"
                            placeholder="Enter admin name"
                        />
                    </div>

                    <div>
                        <label className="block text-white mb-2">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="w-full p-3 rounded-lg bg-slate-900 text-white border border-slate-600"
                            placeholder="Enter email"
                        />
                    </div>

                    <div>
                        <label className="block text-white mb-2">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            minLength="6"
                            required
                            className="w-full p-3 rounded-lg bg-slate-900 text-white border border-slate-600"
                            placeholder="Minimum 6 characters"
                        />
                    </div>

                    <div>
                        <label className="block text-white mb-2">Phone</label>
                        <input
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-slate-900 text-white border border-slate-600"
                            placeholder="Enter phone number"
                        />
                    </div>

                    <div>
                        <label className="block text-white mb-2">Organization</label>
                        <select
                            name="organizationId"
                            value={form.organizationId}
                            onChange={handleChange}
                            required
                            className="w-full p-3 rounded-lg bg-slate-900 text-white border border-slate-600"
                        >
                            <option value="">Select Organization</option>
                            {organizations
                                .filter(org => org.status === 'Approved')
                                .map(org => (
                                    <option key={org._id} value={org._id}>
                                        {org.name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold p-3 rounded-lg"
                    >
                        {submitting ? 'Creating...' : 'Create Admin'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreateOrganizationAdmin;