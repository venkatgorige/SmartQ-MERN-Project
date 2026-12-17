import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';

import {
  Building2,
  Users,
  CalendarDays,
  Clock,
  Bell,
  BarChart3,
  Settings,
  ClipboardList,
  CheckCircle,
  Star
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const role = user?.role || 'Customer';

  const dashboardData = {
    SuperAdmin: {
      title: 'Super Admin Dashboard',
      description: 'Manage organizations and monitor SmartQ.',
      features: [
        { name: 'Organization Approvals', description: 'Review organization applications.', icon: Building2, path: '/organizations' },
        { name: 'Create Organization Admin', description: 'Assign organization administrators.', icon: Users, path: '/create-organization-admin' },
        { name: 'Analytics', description: 'Monitor platform statistics.', icon: BarChart3, path: '/analytics' }
      ]
    },

    OrganizationAdmin: {
      title: 'Organization Dashboard',
      description: 'Manage your organization and its operations.',
      features: [
        { name: 'Branches', description: 'Manage organization branches.', icon: Building2, path: '/branches' },
        { name: 'Departments', description: 'Manage departments.', icon: ClipboardList, path: '/departments' },
        { name: 'Services', description: 'Manage organization services.', icon: Settings, path: '/services' },
        { name: 'Staff Management', description: 'Manage staff members.', icon: Users, path: '/staff' },
        { name: 'Analytics', description: 'View queue and appointment statistics.', icon: BarChart3, path: '/analytics' }
      ]
    },

    Staff: {
      title: 'Staff Dashboard',
      description: 'Manage customer queues and appointments.',
      features: [
        { name: 'Queue Management', description: 'Manage waiting customer tokens.', icon: Clock, path: '/queue' },
        { name: 'Appointments', description: 'View customer appointments.', icon: CalendarDays, path: '/appointments' },
        { name: 'Notifications', description: 'Check notifications.', icon: Bell, path: '/notifications' }
      ]
    },

    Customer: {
      title: 'Customer Dashboard',
      description: 'Join queues and manage your appointments.',
      features: [
        { name: 'Join Queue', description: 'Get a token without waiting in line.', icon: Clock, path: '/join-queue' },
        { name: 'Book Appointment', description: 'Schedule your service appointment.', icon: CalendarDays, path: '/book-appointment' },
        { name: 'My Appointments', description: 'View and manage your bookings.', icon: ClipboardList, path: '/appointments' },
        { name: 'Notifications', description: 'Check your latest notifications.', icon: Bell, path: '/notifications' },
        { name: 'Reviews', description: 'Share your service experience.', icon: Star, path: '/reviews' }
      ]
    }
  };

  const currentDashboard = dashboardData[role] || dashboardData.Customer;

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-8 shadow-xl">
          <p className="text-blue-100 text-sm font-medium">
            SMARTQ DIGITAL QUEUE MANAGEMENT
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white">
            Welcome, {user?.name || 'User'}!
          </h1>

          <p className="mt-3 text-blue-100">
            {currentDashboard.description}
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm text-white">
            <CheckCircle size={16} />
            {role}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-100">
            {currentDashboard.title}
          </h2>

          <p className="mt-2 text-slate-400">
            Your SmartQ workspace overview.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {currentDashboard.features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link
                key={feature.path}
                to={feature.path}
                className="block rounded-2xl border border-slate-700 bg-slate-800 p-6 transition hover:-translate-y-1 hover:border-blue-500 hover:bg-slate-700/70"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                  <Icon size={25} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-white">
                  {feature.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {feature.description}
                </p>

                <span className="mt-4 inline-block text-sm font-semibold text-blue-400">
                  Open Page →
                </span>
              </Link>
            );
          })}
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
          <h2 className="text-lg font-semibold text-white">
            Account Information
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Name</p>
              <p className="mt-1 text-white">{user?.name || 'N/A'}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Email</p>
              <p className="mt-1 text-white">{user?.email || 'N/A'}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Role</p>
              <p className="mt-1 text-white">{role}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Platform</p>
              <p className="mt-1 text-white">SmartQ</p>
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;