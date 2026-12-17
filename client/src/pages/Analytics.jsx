import React, { useEffect, useState } from 'react';
import {
    BarChart3,
    Users,
    Clock,
    CheckCircle,
    CalendarDays,
    RefreshCw
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';

const Analytics = () => {
    const { user } = useAuth();

    const [organizations, setOrganizations] = useState([]);
    const [organizationId, setOrganizationId] = useState('');
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const isSuperAdmin = user?.role === 'SuperAdmin';

    useEffect(() => {
        const loadOrganizations = async () => {
            if (isSuperAdmin) {
                try {
                    const response = await api.get('/organizations');

                    const data = response.data?.data;
                    const list = Array.isArray(data)
                        ? data
                        : data?.organizations || [];

                    setOrganizations(list);

                    if (list.length > 0) {
                        setOrganizationId(list[0]._id);
                    }
                } catch (err) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load organizations.'
                    );
                }
            } else {
                const orgId =
                    typeof user?.organization === 'object'
                        ? user?.organization?._id
                        : user?.organization;

                if (orgId) {
                    setOrganizationId(orgId);
                } else {
                    setError('Your account is not linked to an organization.');
                }
            }
        };

        if (user) {
            loadOrganizations();
        }
    }, [user, isSuperAdmin]);

    const fetchAnalytics = async () => {
        if (!organizationId) return;

        try {
            setLoading(true);
            setError('');

            const response = await api.get(
                `/analytics/${organizationId}`
            );

            setAnalytics(response.data.data);
        } catch (err) {
            setAnalytics(null);
            setError(
                err.response?.data?.message ||
                'Unable to load analytics.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (organizationId) {
            fetchAnalytics();
        }
    }, [organizationId]);

    const cards = analytics
        ? [
            {
                title: 'Total Queue Tokens',
                value: analytics.queue?.total ?? 0,
                icon: Users
            },
            {
                title: 'Waiting Customers',
                value: analytics.queue?.waiting ?? 0,
                icon: Clock
            },
            {
                title: 'Completed Queue',
                value: analytics.queue?.completed ?? 0,
                icon: CheckCircle
            },
            {
                title: 'Total Appointments',
                value: analytics.appointments?.total ?? 0,
                icon: CalendarDays
            },
            {
                title: 'Booked Appointments',
                value: analytics.appointments?.booked ?? 0,
                icon: Clock
            },
            {
                title: 'Completed Appointments',
                value: analytics.appointments?.completed ?? 0,
                icon: CheckCircle
            }
        ]
        : [];

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Analytics Dashboard
                        </h1>
                        <p className="text-slate-400 mt-1">
                            Monitor queue and appointment performance.
                        </p>
                    </div>

                    <button
                        onClick={fetchAnalytics}
                        disabled={!organizationId || loading}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {isSuperAdmin && (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                        <label className="block text-sm text-slate-300 mb-2">
                            Select Organization
                        </label>

                        <select
                            value={organizationId}
                            onChange={(e) => setOrganizationId(e.target.value)}
                            className="w-full rounded-lg border border-slate-600 bg-slate-900 p-3 text-white"
                        >
                            <option value="">Select an organization</option>

                            {organizations.map((org) => (
                                <option key={org._id} value={org._id}>
                                    {org.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {error && (
                    <div className="rounded-lg border border-red-700 bg-red-900/30 p-4 text-red-300">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="py-12 text-center text-slate-400">
                        Loading analytics...
                    </div>
                ) : analytics ? (
                    <>
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                            <div className="flex items-center gap-3">
                                <BarChart3 className="text-blue-400" size={28} />
                                <div>
                                    <p className="text-sm text-slate-400">
                                        Organization
                                    </p>
                                    <h2 className="text-xl font-bold text-white">
                                        {analytics.organizationName}
                                    </h2>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {cards.map((card) => {
                                const Icon = card.icon;

                                return (
                                    <div
                                        key={card.title}
                                        className="rounded-xl border border-slate-700 bg-slate-800 p-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-slate-400">
                                                {card.title}
                                            </p>
                                            <Icon size={24} className="text-blue-400" />
                                        </div>

                                        <p className="mt-4 text-3xl font-bold text-white">
                                            {card.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    !error && (
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
                            <BarChart3
                                size={40}
                                className="mx-auto mb-3 text-slate-500"
                            />
                            <p className="text-slate-300">
                                Select an organization to view analytics.
                            </p>
                        </div>
                    )
                )}

            </div>
        </DashboardLayout>
    );
};

export default Analytics;