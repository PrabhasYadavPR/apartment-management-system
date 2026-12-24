import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Home,
  AlertCircle,
  CalendarCheck,
  Receipt,
  User,
  Phone,
  Mail,
  ArrowRight,
  RefreshCw,
  Plus
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const TenantDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTenantDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/tenant');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-brand-600" />
          <p className="text-xs text-slate-500 font-medium">Loading resident portal...</p>
        </div>
      </div>
    );
  }

  const { tenant, stats, charts, upcomingBookings, recentActivities } = data;

  return (
    <div className="space-y-6">
      {/* Top Banner with Apartment & Owner Information */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
            Resident Tenant Portal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            Welcome, {user?.full_name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Residing in Apartment <strong>Unit {tenant?.apartment_number || user?.apartment_number}</strong> ({tenant?.building_block || 'Block A'} • {tenant?.bhk_type})
          </p>
        </div>

        {/* Owner Information Box */}
        {tenant?.owner_name && (
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">
              Flat Owner Contact
            </span>
            <div className="font-bold text-slate-900 dark:text-white">{tenant.owner_name}</div>
            <div className="text-slate-500 mt-0.5">{tenant.owner_phone || tenant.owner_email}</div>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <StatCard
          title="Active Tickets"
          value={stats.activeComplaints}
          icon={AlertCircle}
          color="amber"
          subtitle="Tickets in progress"
        />
        <StatCard
          title="Resolved Tickets"
          value={stats.completedComplaints}
          icon={AlertCircle}
          color="emerald"
          subtitle="Completed maintenance"
        />
        <StatCard
          title="Upcoming Bookings"
          value={stats.upcomingBookingsCount}
          icon={CalendarCheck}
          color="teal"
          subtitle="Facility reservations"
        />
        <StatCard
          title="Outstanding Dues"
          value={`₹${stats.totalOutstanding.toFixed(2)}`}
          icon={Receipt}
          color="rose"
          subtitle={`${stats.pendingBillsCount} pending invoice(s)`}
        />
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          to="/tenant/complaints"
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 shadow-sm flex items-center justify-between group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Raise Complaint</h4>
              <p className="text-[11px] text-slate-500">Report plumbing, electrical, etc.</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          to="/tenant/amenities"
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 shadow-sm flex items-center justify-between group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-600">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Book Amenity</h4>
              <p className="text-[11px] text-slate-500">Playground, pool, gym, etc.</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          to="/tenant/bills"
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 shadow-sm flex items-center justify-between group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-brand-600">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">View Bills</h4>
              <p className="text-[11px] text-slate-500">Download invoices & pay dues</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Grid: Upcoming Bookings & Complaint Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Amenity Reservations</h3>
            <Link to="/tenant/amenities" className="text-xs font-semibold text-brand-600 hover:underline">
              Book More
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingBookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No upcoming reservations scheduled.</p>
            ) : (
              upcomingBookings.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{b.amenity_name}</h4>
                    <span className="text-[11px] text-slate-500">
                      Date: {b.booking_date} {b.slot_name ? `• ${b.slot_name}` : ''}
                    </span>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Complaint Status Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Complaint Status Overview</h3>
          <div className="h-56 w-full">
            {charts?.complaintDistribution?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.complaintDistribution}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={({ status, count }) => `${status}: ${count}`}
                  >
                    {charts.complaintDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-400">
                No complaints logged yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Recent Resident Activity</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recentActivities.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No recent activity.</p>
          ) : (
            recentActivities.map((act, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    act.type === 'complaint' ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'
                  }`}>
                    {act.type}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{act.ref}</span>
                  <span className="text-slate-500">{act.title}</span>
                </div>
                <StatusBadge status={act.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
