import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Home,
  Users,
  AlertCircle,
  CalendarCheck,
  Receipt,
  ArrowRight,
  RefreshCw,
  Repeat,
  CheckCircle2,
  Filter
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';

const OwnerDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [complaintPriorityFilter, setComplaintPriorityFilter] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/owner');
      if (res.data.success) {
        setDashboardData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleMode = async () => {
    const currentMode = dashboardData?.owner?.occupancy_mode || user?.occupancy_mode;
    const newMode = currentMode === 'self_occupied' ? 'rental' : 'self_occupied';

    setSwitching(true);
    setNotice({ type: '', text: '' });

    try {
      const res = await api.post('/owners/me/switch-mode', { newMode });
      if (res.data.success) {
        setNotice({ type: 'success', text: res.data.message });
        await refreshUser();
        fetchDashboard();
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.message || 'Failed to switch occupancy mode.' });
    } finally {
      setSwitching(false);
    }
  };

  if (loading || !dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-brand-600" />
          <p className="text-xs text-slate-500 font-medium">Loading owner portal...</p>
        </div>
      </div>
    );
  }

  const { owner, stats, recentComplaints, recentBookings } = dashboardData;
  const isSelf = owner?.occupancy_mode === 'self_occupied';

  return (
    <div className="space-y-6">
      {/* Banner with Operating Mode Toggle */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Welcome, {user?.full_name}
            </h2>
            <StatusBadge status={owner?.occupancy_mode} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Owner Profile for Apartment Unit <strong>{owner?.apartment_number}</strong> ({owner?.building_block} • {owner?.bhk_type})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleMode}
            disabled={switching}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all ${
              isSelf
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Repeat className={`w-3.5 h-3.5 ${switching ? 'animate-spin' : ''}`} />
            {isSelf ? 'Switch to Rental Mode' : 'Switch to Self-Occupied Mode'}
          </button>
        </div>
      </div>

      {notice.text && (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
          notice.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{notice.text}</span>
          <button onClick={() => setNotice({ type: '', text: '' })} className="font-bold ml-2">✕</button>
        </div>
      )}

      {/* Mode Explanation Card */}
      <div className={`p-4 rounded-2xl border text-xs ${
        isSelf
          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/40 text-blue-900 dark:text-blue-200'
          : 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200'
      }`}>
        <h4 className="font-bold mb-1">
          {isSelf ? 'Mode A: Self-Occupied Residence' : 'Mode B: Rental Investment Property'}
        </h4>
        <p className="text-slate-600 dark:text-slate-400">
          {isSelf
            ? 'You are currently residing in this apartment. You have direct access to book all 5 amenities, raise maintenance complaints, and view society billing without duplicate accounts.'
            : 'You are renting out this apartment. You can add and manage tenant leases, review complaints logged by your tenants, and monitor apartment occupancy.'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <StatCard
          title={isSelf ? "Occupancy" : "Active Tenants"}
          value={isSelf ? "Owner Living" : `${stats.activeTenants} Registered`}
          icon={isSelf ? Home : Users}
          color={isSelf ? "blue" : "emerald"}
          subtitle={isSelf ? "Self-occupied flat" : "Leased to residents"}
        />
        <StatCard
          title="Active Tickets"
          value={stats.pendingComplaints}
          icon={AlertCircle}
          color="amber"
          subtitle="Tickets in progress"
        />
        <StatCard
          title="Total Reservations"
          value={stats.totalBookings}
          icon={CalendarCheck}
          color="teal"
          subtitle="Playground & halls"
        />
        <StatCard
          title="Outstanding Bills"
          value={`₹${stats.outstandingAmount.toFixed(2)}`}
          icon={Receipt}
          color="rose"
          subtitle="Unpaid maintenance/dues"
        />
      </div>

      {/* Rental Mode Quick Action */}
      {!isSelf && (
        <div className="bg-gradient-to-r from-brand-600 to-teal-600 rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div>
            <h3 className="text-base font-bold">Tenant Management Active</h3>
            <p className="text-xs text-brand-100 mt-1">
              Add new tenant leases, update tenancy periods, or view complaints filed by your renters.
            </p>
          </div>
          <Link
            to="/owner/tenants"
            className="px-4 py-2 bg-white text-brand-700 hover:bg-slate-50 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all self-start sm:self-auto"
          >
            Manage Tenants <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Recent Complaints and Bookings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Complaints */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Apartment Maintenance Tickets</h3>
            <Link to="/owner/complaints" className="text-xs font-semibold text-brand-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentComplaints.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No maintenance complaints raised yet.</p>
            ) : (
              recentComplaints.map(c => (
                <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{c.complaint_number}</span> - {c.title}
                    <div className="text-[11px] text-slate-400 mt-0.5">By {c.resident_name} • {c.category}</div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Amenity Reservations</h3>
            <Link to="/owner/bookings" className="text-xs font-semibold text-brand-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentBookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No reservations made for this unit yet.</p>
            ) : (
              recentBookings.map(b => (
                <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{b.amenity_name}</span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Date: {b.booking_date} {b.slot_name ? `(${b.slot_name})` : ''}
                    </div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
