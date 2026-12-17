import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import {
    RefreshCw,
    Play,
    CheckCircle,
    SkipForward,
    RotateCcw,
    UserX,
    Clock
} from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const Queue = () => {
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState('');
    const [tokens, setTokens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState('');

    const loadStaffServices = useCallback(async () => {
        try {
            const response = await api.get('/staff');
            const staffProfiles = response.data.data || [];

            const assigned = staffProfiles.flatMap((profile) =>
                (profile.assignedServices || []).map((service) => ({
                    _id: service._id || service,
                    name: service.name || 'Queue Service'
                }))
            );

            const uniqueServices = [
                ...new Map(assigned.map((service) => [service._id, service])).values()
            ];

            setServices(uniqueServices);

            if (uniqueServices.length > 0) {
                setSelectedService((current) =>
                    uniqueServices.some((service) => service._id === current)
                        ? current
                        : uniqueServices[0]._id
                );
            }
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to load assigned services.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const loadQueue = useCallback(async () => {
        if (!selectedService) {
            setTokens([]);
            return;
        }

        try {
            const response = await api.get(`/queue/${selectedService}`);
            setTokens(response.data.data || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to load queue.'
            );
        }
    }, [selectedService]);

    useEffect(() => {
        loadStaffServices();
    }, [loadStaffServices]);

    useEffect(() => {
        if (!selectedService) return;

        loadQueue();

        const socket = io(
            import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
        );

        socket.emit('joinQueueRoom', selectedService);

        socket.on('queueUpdated', () => {
            loadQueue();
        });

        return () => {
            socket.disconnect();
        };
    }, [selectedService, loadQueue]);

    const performAction = async (action, tokenId) => {
        setActionLoading(true);
        setMessage('');

        try {
            if (action === 'next') {
                await api.post(`/queue/${selectedService}/next`);
            } else {
                await api.put(`/queue/${tokenId}/${action}`);
            }

            setMessage('Queue updated successfully.');
            await loadQueue();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Queue action failed.'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const statusStyle = (status) => {
        const styles = {
            Waiting: 'bg-yellow-500/10 text-yellow-400',
            Called: 'bg-blue-500/10 text-blue-400',
            Serving: 'bg-indigo-500/10 text-indigo-400',
            Completed: 'bg-green-500/10 text-green-400',
            Skipped: 'bg-orange-500/10 text-orange-400',
            'No-Show': 'bg-red-500/10 text-red-400',
            Cancelled: 'bg-slate-500/10 text-slate-400'
        };

        return styles[status] || 'bg-slate-500/10 text-slate-300';
    };

    const currentToken = tokens.find(
        (token) => token.status === 'Serving'
    );

    const waitingCount = tokens.filter(
        (token) => token.status === 'Waiting'
    ).length;

    const calledCount = tokens.filter(
        (token) => token.status === 'Called'
    ).length;

    const skippedTokens = tokens.filter(
        (token) => token.status === 'Skipped'
    );

    if (loading) {
        return (
            <DashboardLayout>
                <p className="text-slate-300">Loading queue console...</p>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Queue Management
                        </h1>
                        <p className="text-slate-400 mt-1">
                            Manage customer tokens and service counters.
                        </p>
                    </div>

                    <button
                        onClick={loadQueue}
                        disabled={!selectedService}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {message && (
                    <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
                        {message}
                    </div>
                )}

                <div className="glass rounded-xl p-5">
                    <label className="block text-sm text-slate-300 mb-2">
                        Select Assigned Service
                    </label>

                    <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full md:w-96 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
                    >
                        {services.length === 0 && (
                            <option value="">No assigned services</option>
                        )}

                        {services.map((service) => (
                            <option key={service._id} value={service._id}>
                                {service.name}
                            </option>
                        ))}
                    </select>
                </div>

                {services.length === 0 ? (
                    <div className="glass rounded-xl p-8 text-center">
                        <Clock className="mx-auto mb-3 text-slate-400" size={36} />
                        <h2 className="text-lg font-semibold text-white">
                            No Services Assigned
                        </h2>
                        <p className="text-slate-400 mt-2">
                            Ask your Organization Admin to assign a queue service.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                            <div className="glass rounded-xl p-5">
                                <p className="text-slate-400 text-sm">Waiting</p>
                                <p className="text-3xl font-bold text-yellow-400 mt-2">
                                    {waitingCount}
                                </p>
                            </div>

                            <div className="glass rounded-xl p-5">
                                <p className="text-slate-400 text-sm">Called</p>
                                <p className="text-3xl font-bold text-blue-400 mt-2">
                                    {calledCount}
                                </p>
                            </div>

                            <div className="glass rounded-xl p-5">
                                <p className="text-slate-400 text-sm">Now Serving</p>
                                <p className="text-3xl font-bold text-indigo-400 mt-2">
                                    {currentToken
                                        ? `#${currentToken.tokenNumber}`
                                        : '--'}
                                </p>
                            </div>

                        </div>

                        <div className="glass rounded-xl p-5">
                            <h2 className="text-lg font-semibold text-white mb-4">
                                Counter Controls
                            </h2>

                            <button
                                onClick={() => performAction('next')}
                                disabled={actionLoading || waitingCount === 0}
                                className="flex items-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white"
                            >
                                <Play size={18} />
                                Call Next Token
                            </button>
                        </div>

                        <div className="glass rounded-xl p-5">
                            <h2 className="text-lg font-semibold text-white mb-4">
                                Queue Tokens
                            </h2>

                            {tokens.length === 0 ? (
                                <p className="text-slate-400">
                                    No queue tokens available.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="text-slate-400 text-sm border-b border-slate-700">
                                                <th className="py-3 px-3">Token</th>
                                                <th className="py-3 px-3">Customer</th>
                                                <th className="py-3 px-3">Status</th>
                                                <th className="py-3 px-3">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {tokens.map((token) => (
                                                <tr
                                                    key={token._id}
                                                    className="border-b border-slate-800"
                                                >
                                                    <td className="py-4 px-3 font-bold text-white">
                                                        #{token.tokenNumber}
                                                    </td>

                                                    <td className="py-4 px-3 text-slate-300">
                                                        {token.customer?.name || 'Customer'}
                                                    </td>

                                                    <td className="py-4 px-3">
                                                        <span className={`px-3 py-1 rounded-full text-xs ${statusStyle(token.status)}`}>
                                                            {token.status}
                                                        </span>
                                                    </td>

                                                    <td className="py-4 px-3">
                                                        <div className="flex flex-wrap gap-2">

                                                            {token.status === 'Called' && (
                                                                <>
                                                                    <button
                                                                        title="Start Service"
                                                                        disabled={actionLoading}
                                                                        onClick={() => performAction('start', token._id)}
                                                                        className="p-2 rounded bg-blue-600 text-white"
                                                                    >
                                                                        <Play size={16} />
                                                                    </button>

                                                                    <button
                                                                        title="Skip Token"
                                                                        disabled={actionLoading}
                                                                        onClick={() => performAction('skip', token._id)}
                                                                        className="p-2 rounded bg-orange-600 text-white"
                                                                    >
                                                                        <SkipForward size={16} />
                                                                    </button>

                                                                    <button
                                                                        title="Mark No-Show"
                                                                        disabled={actionLoading}
                                                                        onClick={() => performAction('no-show', token._id)}
                                                                        className="p-2 rounded bg-red-600 text-white"
                                                                    >
                                                                        <UserX size={16} />
                                                                    </button>
                                                                </>
                                                            )}

                                                            {token.status === 'Serving' && (
                                                                <button
                                                                    title="Complete Service"
                                                                    disabled={actionLoading}
                                                                    onClick={() => performAction('complete', token._id)}
                                                                    className="p-2 rounded bg-green-600 text-white"
                                                                >
                                                                    <CheckCircle size={16} />
                                                                </button>
                                                            )}

                                                            {token.status === 'Skipped' && (
                                                                <button
                                                                    title="Recall Token"
                                                                    disabled={actionLoading}
                                                                    onClick={() => performAction('recall', token._id)}
                                                                    className="p-2 rounded bg-indigo-600 text-white"
                                                                >
                                                                    <RotateCcw size={16} />
                                                                </button>
                                                            )}

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {skippedTokens.length > 0 && (
                            <p className="text-sm text-slate-400">
                                {skippedTokens.length} skipped token(s) can be recalled from the table.
                            </p>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    );
};

export default Queue;