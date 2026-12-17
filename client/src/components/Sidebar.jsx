import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Building2,
  Users,
  CalendarDays,
  Clock,
  ClipboardList,
  BarChart3,
  Bell,
  Settings,
  CheckCircle,
  Star
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const roleMenus = {
    SuperAdmin: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Organization Approvals', path: '/organizations', icon: CheckCircle },
      { name: 'Create Organization Admin', path: '/create-organization-admin', icon: Users },
      { name: 'Analytics', path: '/analytics', icon: BarChart3 },
      { name: 'Profile', path: '/profile', icon: User }
    ],

    OrganizationAdmin: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Branches', path: '/branches', icon: Building2 },
      { name: 'Departments', path: '/departments', icon: ClipboardList },
      { name: 'Services', path: '/services', icon: Settings },
      { name: 'Staff', path: '/staff', icon: Users },
      { name: 'Analytics', path: '/analytics', icon: BarChart3 },
      { name: 'Profile', path: '/profile', icon: User }
    ],

    Staff: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Queue Management', path: '/queue', icon: Clock },
      { name: 'Appointments', path: '/appointments', icon: CalendarDays },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'Profile', path: '/profile', icon: User }
    ],

    Customer: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Join Queue', path: '/join-queue', icon: Clock },
      { name: 'Book Appointment', path: '/book-appointment', icon: CalendarDays },
      { name: 'My Appointments', path: '/appointments', icon: ClipboardList },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'Reviews', path: '/reviews', icon: Star },
      { name: 'Profile', path: '/profile', icon: User }
    ]
  };

  const links = roleMenus[user?.role] || roleMenus.Customer;

  return (
    <aside
      className={`fixed md:sticky top-[73px] left-0 h-[calc(100vh-73px)] w-64 glass border-r border-slate-800 transition-transform duration-300 z-30 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >
      <div className="p-6 flex flex-col h-full justify-between">

        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 block mb-4">
              {user?.role || 'Menu'} Menu
            </span>

            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;

                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                        : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {user && (
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 block mb-4">
                User Details
              </span>

              <div className="px-3 space-y-2">
                <p className="text-sm text-slate-200 font-medium truncate">
                  {user.name}
                </p>

                <p className="text-xs text-slate-400 truncate">
                  {user.email}
                </p>

                <p className="text-xs text-indigo-400">
                  {user.role}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-800/80 pt-4">
          <p className="text-xs text-slate-500 px-3">
            SmartQ Digital Queue Management
          </p>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
