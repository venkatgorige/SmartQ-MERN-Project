import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { CheckCircle, XCircle, Building2, RefreshCw } from 'lucide-react';

const Organizations = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/super-admin/applications/pending');

            const data = response.data.data;
            setApplications(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load organization applications.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleAction = async (id, action) => {
        try {
            setMessage('');
            setError('');

            await api.put(`/super-admin/applications/${id}/${action}`);

            setMessage(`Organization ${action}d successfully.`);
            fetchApplications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${action} organization.`
            );
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Organization Approvals
                        </h1>
                        <p className="mt-2 text-slate-400">
                            Review and manage organization registration requests.
                        </p>
                    </div>

                    <button
                        onClick={fetchApplications}
                        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {message && (
                    <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-slate-400">Loading applications...</p>
                ) : applications.length === 0 ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
                        <Building2 size={40} className="mx-auto text-slate-500" />
                        <h2 className="mt-4 text-lg font-semibold text-white">
                            No Pending Applications
                        </h2>
                        <p className="mt-2 text-slate-400">
                            New organization applications will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                        {applications.map((application) => {
                            const organization =
                                application.organization || application;

                            return (
                                <div
                                    key={application._id}
                                    className="rounded-xl border border-slate-700 bg-slate-800 p-6"
                                >
                                    <div className="flex items-center gap-3">
                                        <Building2 className="text-indigo-400" size={25} />

                                        <h2 className="text-lg font-semibold text-white">
                                            {organization.name || 'Organization'}
                                        </h2>
                                    </div>

                                    <div className="mt-5 space-y-2 text-sm text-slate-300">
                                        <p>
                                            <span className="text-slate-400">Email: </span>
                                            {organization.email || application.email || 'N/A'}
                                        </p>

                                        <p>
                                            <span className="text-slate-400">Phone: </span>
                                            {organization.phone || application.phone || 'N/A'}
                                        </p>

                                        <p>
                                            <span className="text-slate-400">Status: </span>
                                            <span className="text-yellow-400">Pending</span>
                                        </p>
                                    </div>

                                    <div className="mt-6 flex gap-3">
                                        <button
                                            onClick={() =>
                                                handleAction(application._id, 'approve')
                                            }
                                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-500"
                                        >
                                            <CheckCircle size={17} />
                                            Approve
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleAction(application._id, 'reject')
                                            }
                                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-500"
                                        >
                                            <XCircle size={17} />
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default Organizations;