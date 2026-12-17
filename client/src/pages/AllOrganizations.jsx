import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { Building2, RefreshCw } from 'lucide-react';

const AllOrganizations = () => {
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOrganizations = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/organizations');

            const result = response.data.data;
            const list = Array.isArray(result)
                ? result
                : result?.organizations || [];

            setOrganizations(list);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load organizations.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrganizations();
    }, []);

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            All Organizations
                        </h1>
                        <p className="mt-2 text-slate-400">
                            View registered organizations in SmartQ.
                        </p>
                    </div>

                    <button
                        onClick={fetchOrganizations}
                        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="text-slate-400">Loading organizations...</p>
                ) : error ? (
                    <div className="rounded-lg bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                ) : organizations.length === 0 ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
                        <Building2
                            size={40}
                            className="mx-auto text-slate-500"
                        />
                        <h2 className="mt-4 text-lg font-semibold text-white">
                            No Organizations Found
                        </h2>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {organizations.map((org) => (
                            <div
                                key={org._id}
                                className="rounded-xl border border-slate-700 bg-slate-800 p-6"
                            >
                                <Building2 size={28} className="text-indigo-400" />

                                <h2 className="mt-4 text-lg font-semibold text-white">
                                    {org.name}
                                </h2>

                                <p className="mt-2 text-sm text-slate-400">
                                    {org.email || 'No email available'}
                                </p>

                                <p className="mt-3 text-sm text-slate-300">
                                    Status: {org.status || 'N/A'}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default AllOrganizations;