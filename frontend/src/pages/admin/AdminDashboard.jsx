import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Building,
  Home,
  AlertCircle,
  Clock,
  CheckCircle2,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Filter,
  ArrowRight
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [complaintPriorityFilter, setComplaintPriorityFilter] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/admin');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (e) {
      console.error('Failed to load admin dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-brand-600" />
          <p className="text-xs text-slate-500 font-medium">Loading society analytics...</p>
        </div>
      </div>
    );
  }

  const { stats, charts, recentActivity, recentComplaints = [] } = data;

  const filteredComplaints = complaintPriorityFilter
    ? recentComplaints.filter((c) => c.priority === complaintPriorityFilter)
    : recentComplaints;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Society Administration Dashboard</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time analytics and residential operations overview for Greenwood Heights
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Stats
        </button>
      </div>

      {/* 10 Dashboard Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <StatCard
          title="Total Owners"
          value={stats.totalOwners}
          icon={Users}
          color="blue"
          subtitle="Registered flat owners"
        />
        <StatCard
          title="Active Tenants"
          value={stats.totalTenants}
          icon={UserCheck}
          color="emerald"
          subtitle="Active lease residents"
        />
        <StatCard
          title="Occupied Units"
          value={stats.totalOccupiedApartments}
          icon={Home}
          color="indigo"
          subtitle={`Out of ${stats.totalApartments} units`}
        />
        <StatCard
          title="Vacant Units"
          value={stats.totalVacantApartments}
          icon={Building}
          color="amber"
          subtitle="Ready for possession"
        />
        <StatCard
          title="Total Bookings"
          value={stats.totalBookings}
          icon={CalendarCheck}
          color="teal"
          subtitle="Amenity reservations"
        />
        <StatCard
          title="Total Complaints"
          value={stats.totalComplaints}
          icon={AlertCircle}
          color="rose"
          subtitle="Logged maintenance tickets"
        />
        <StatCard
          title="Pending Tickets"
          value={stats.pendingComplaints}
          icon={Clock}
          color="amber"
          subtitle="In queue / progress"
        />
        <StatCard
          title="Resolved Tickets"
          value={stats.completedComplaints}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Signed off by staff"
        />
        <StatCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString('en-IN')}`}
          icon={DollarSign}
          color="emerald"
          subtitle="Collected payments"
        />
        <StatCard
          title="Outstanding Due"
          value={`₹${stats.outstandingPayments.toLocaleString('en-IN')}`}
          icon={TrendingUp}
          color="rose"
          subtitle="Pending invoices"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Monthly Revenue Graph */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Monthly Revenue Trends</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyRevenue}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `₹${val}`} />
                <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Complaint Status Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Complaint Status Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.complaintDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}
                >
                  {charts.complaintDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Amenity Booking Distribution */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Amenity Bookings Popularity</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.amenityDistribution} layout="vertical">
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="amenity_name" type="category" stroke="#94a3b8" fontSize={11} width={110} />
                <Tooltip formatter={(value) => [value, 'Total Bookings']} />
                <Bar dataKey="bookings_count" fill="#0d9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Apartment Occupancy Donut */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Apartment Occupancy Split</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.occupancyStats}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#3b82f6" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. Monthly Complaint Trends (Area Chart) */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Monthly Complaint Velocity</h3>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.complaintTrends}>
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip formatter={(val) => [val, 'Tickets Logged']} />
              <Area type="monotone" dataKey="count" stroke="#ef4444" fill="#fee2e2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Maintenance Complaints Section with Priority Filter */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Maintenance Complaints</h3>
              <p className="text-[11px] text-slate-400">Live ticket queue filtered by urgency level</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Priority Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] font-semibold text-slate-500">Priority:</span>
              <select
                value={complaintPriorityFilter}
                onChange={(e) => setComplaintPriorityFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="">All Priorities</option>
                <option value="Emergency">Emergency</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <Link
              to="/admin/complaints"
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              Manage All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredComplaints.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No maintenance complaints found {complaintPriorityFilter ? `matching "${complaintPriorityFilter}" priority` : ''}.
            </div>
          ) : (
            filteredComplaints.slice(0, 6).map((c) => (
              <div key={c.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-start gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{c.complaint_number}</span>
                      <span className="text-slate-400">•</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{c.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Flat {c.apartment_number} • Resident: {c.resident_name || 'N/A'} • Category: {c.category}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <StatusBadge status={c.priority} />
                  <StatusBadge status={c.status} />
                  <span className="text-[10px] text-slate-400 whitespace-nowrap hidden md:inline">
                    {new Date(c.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Activity List */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Recent Society Activity Stream</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recentActivity && recentActivity.length > 0 ? (
            recentActivity.map((act, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    act.type === 'complaint' ? 'bg-rose-100 text-rose-700' :
                    act.type === 'booking' ? 'bg-teal-100 text-teal-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {act.type}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{act.ref}</span>
                  <span className="text-slate-500 truncate max-w-xs">{act.description}</span>
                </div>
                <span className="text-slate-400 text-[11px] whitespace-nowrap">
                  {new Date(act.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 py-3">No activity recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
