import React, { useEffect, useState } from 'react';
import { Ticket, RefreshCw, QrCode } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const JoinQueue = () => {
    const [organizations, setOrganizations] = useState([]);
    const [branches, setBranches] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [services, setServices] = useState([]);

    const [organization, setOrganization] = useState('');
    const [branch, setBranch] = useState('');
    const [department, setDepartment] = useState('');
    const [service, setService] = useState('');

    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [scanning, setScanning] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [token, setToken] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (!scanning) return;

        const scanner = new Html5Qrcode('smartq-qr-reader');

        const startScanner = async () => {
            try {
                await scanner.start(
                    { facingMode: 'environment' },
                    { fps: 10, qrbox: { width: 250, height: 250 } },
                    async (decodedText) => {
                        try {
                            let data;

                            if (decodedText.startsWith('{')) {
                                data = JSON.parse(decodedText);
                            } else {
                                const url = new URL(decodedText);
                                data = {
                                    organization: url.searchParams.get('organization'),
                                    branch: url.searchParams.get('branch'),
                                    department: url.searchParams.get('department'),
                                    service: url.searchParams.get('service')
                                };
                            }

                            if (
                                !data.organization ||
                                !data.branch ||
                                !data.department ||
                                !data.service
                            ) {
                                throw new Error('Invalid SmartQ QR Code');
                            }

                            setOrganization(data.organization);
                            setBranch(data.branch);
                            setDepartment(data.department);
                            setService(data.service);

                            setMessage('QR Code scanned successfully. Now join the queue.');
                            setError('');
                            setScanning(false);
                        } catch (err) {
                            setError(err.message || 'Invalid QR Code');
                        }
                    }
                );
            } catch (err) {
                setError('Unable to start camera. Please allow camera permission.');
                setScanning(false);
            }
        };

        startScanner();

        return () => {
            if (scanner.isScanning) {
                scanner.stop().catch(() => { });
            }
        };
    }, [scanning]);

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
                err.response?.data?.message || 'Unable to load queue details.'
            );
        } finally {
            setLoading(false);
        }
    };

    const selectedBranches = branches.filter(
        item => String(item.organization?._id || item.organization) === organization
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
            item.serviceType === 'Queue'
    );

    const handleJoinQueue = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');
        setToken(null);

        if (!organization || !branch || !department || !service) {
            setError('Please select all details.');
            return;
        }

        try {
            setJoining(true);

            const response = await api.post('/queue/join', {
                organization,
                branch,
                department,
                service
            });

            const result = response.data.data;

            setToken(result);
            setMessage(response.data.message || 'Successfully joined the queue!');
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to join the queue.'
            );
        } finally {
            setJoining(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Join Live Queue
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Select an organization or scan its QR code to join.
                    </p>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
                    <button
                        type="button"
                        onClick={() => {
                            setError('');
                            setScanning(!scanning);
                        }}
                        className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold p-3 rounded-lg"
                    >
                        <QrCode size={20} />
                        {scanning ? 'Stop QR Scanner' : 'Scan Venue QR Code'}
                    </button>

                    {scanning && (
                        <div
                            id="smartq-qr-reader"
                            className="bg-white rounded-lg p-3"
                        />
                    )}

                    <p className="text-slate-400 text-sm">
                        Scan a SmartQ venue QR code containing organization,
                        branch, department and service IDs.
                    </p>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                    {loading ? (
                        <div className="text-center text-slate-300 py-8">
                            Loading organizations and services...
                        </div>
                    ) : (
                        <form onSubmit={handleJoinQueue} className="space-y-5">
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
                                    Queue Service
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

                            {error && (
                                <div className="bg-red-500/10 border border-red-500 text-red-300 p-3 rounded-lg">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={joining}
                                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold p-3 rounded-lg"
                            >
                                <Ticket size={20} />
                                {joining ? 'Joining Queue...' : 'Join Queue'}
                            </button>
                        </form>
                    )}
                </div>

                {message && token && (
                    <div className="bg-green-500/10 border border-green-500 rounded-xl p-6 text-center">
                        <Ticket size={36} className="mx-auto text-green-400 mb-3" />
                        <h2 className="text-xl font-bold text-green-300">
                            Successfully Joined!
                        </h2>
                        <p className="text-slate-300 mt-2">{message}</p>
                        <p className="text-white text-3xl font-bold mt-4">
                            Token: {token.tokenNumber ?? token.token ?? 'Created'}
                        </p>
                        <p className="text-slate-400 mt-2">
                            Keep your token number for reference.
                        </p>
                    </div>
                )}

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

export default JoinQueue;