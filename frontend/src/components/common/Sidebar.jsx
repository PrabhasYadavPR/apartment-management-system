import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building,
  Sparkles,
  AlertCircle,
  Receipt,
  Home,
  CalendarCheck,
  User,
  ShieldCheck,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { user } = useAuth();
  const role = user?.role;

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Owner Management', path: '/admin/owners', icon: Users },
    { name: 'Tenant Management', path: '/admin/tenants', icon: UserCheck },
    { name: 'Apartments', path: '/admin/apartments', icon: Building },
    { name: 'Amenities', path: '/admin/amenities', icon: Sparkles },
    { name: 'Complaints', path: '/admin/complaints', icon: AlertCircle },
    { name: 'Billing & Invoices', path: '/admin/billing', icon: Receipt },
  ];

  const ownerLinks = [
    { name: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
    { name: 'My Apartment', path: '/owner/apartment', icon: Home },
    { name: 'My Tenants', path: '/owner/tenants', icon: UserCheck, subtitle: user?.occupancy_mode === 'rental' ? 'Rental Mode' : 'Self-Occupied' },
    { name: 'Complaints', path: '/owner/complaints', icon: AlertCircle },
    { name: 'Amenity Bookings', path: '/owner/bookings', icon: CalendarCheck },
    { name: 'Bills & Invoices', path: '/owner/bills', icon: Receipt },
  ];

  const tenantLinks = [
    { name: 'Dashboard', path: '/tenant/dashboard', icon: LayoutDashboard },
    { name: 'My Complaints', path: '/tenant/complaints', icon: AlertCircle },
    { name: 'Amenity Booking', path: '/tenant/amenities', icon: CalendarCheck },
    { name: 'My Bills', path: '/tenant/bills', icon: Receipt },
  ];

  const getLinks = () => {
    if (role === 'admin') return adminLinks;
    if (role === 'owner') return ownerLinks;
    if (role === 'tenant') return tenantLinks;
    return [];
  };

  const navLinks = getLinks();

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0f172a] text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-brand-500/20">
              G
            </div>
            <div>
              <span className="font-bold text-sm text-white tracking-wide">GREENWOOD</span>
              <span className="block text-[10px] text-teal-400 font-semibold tracking-wider uppercase">
                {role === 'admin' ? 'Admin Portal' : role === 'owner' ? 'Owner Portal' : 'Tenant Portal'}
              </span>
            </div>
          </div>
        </div>

        {/* Operating Mode Indicator for Owners */}
        {role === 'owner' && (
          <div className="px-4 py-3 mx-4 my-3 bg-slate-800/60 rounded-xl border border-slate-700/60">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Operating Mode</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                user?.occupancy_mode === 'self_occupied'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
              }`}>
                {user?.occupancy_mode === 'self_occupied' ? 'Self Occupied' : 'Rental'}
              </span>
            </div>
            {user?.apartment_number && (
              <p className="mt-1 text-[11px] text-slate-300">
                Unit {user.apartment_number} ({user.building_block || 'Block A'})
              </p>
            )}
          </div>
        )}

        {/* Navigation Section */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Menu Navigation
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>{item.name}</span>
                </div>
                {item.subtitle && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.subtitle}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-4 px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Account
          </div>

          <NavLink
            to="/profile"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`
            }
          >
            <User className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span>Profile & Security</span>
          </NavLink>
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Version 1.0.0</span>
          <span className="text-teal-400/80">DBMS Project</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
