import React, { useState, useEffect } from 'react';
import { UserCheck, Search, Eye, Filter, Building, Phone, Mail, Calendar, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const TenantManagement = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/tenants?search=${encodeURIComponent(search)}&status=${statusFilter}`);
      if (res.data.success) {
        setTenants(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [search, statusFilter]);

  const openDetails = async (id) => {
    try {
      const res = await api.get(`/tenants/${id}`);
      if (res.data.success) {
        setSelectedTenant(res.data.data);
        setIsDetailModalOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            Tenant Occupancy Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Monitor active and archived residential leases, leased flats, and tenant activity
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tenant name, email, flat number..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Lease Statuses</option>
            <option value="active">Active Leases</option>
            <option value="inactive">Past / Terminated</option>
          </select>
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Tenant Name</th>
                <th className="py-3 px-4">Apartment Unit</th>
                <th className="py-3 px-4">Leased From (Owner)</th>
                <th className="py-3 px-4">Lease Duration</th>
                <th className="py-3 px-4">Monthly Rent</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">Loading tenant records...</td>
                </tr>
              ) : tenants.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">No tenant records found.</td>
                </tr>
              ) : (
                tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{t.full_name}</div>
                      <div className="text-[11px] text-slate-400">{t.email} • {t.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                      Unit {t.apartment_number} ({t.building_block})
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {t.owner_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {t.lease_start_date} to {t.lease_end_date}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      ₹{parseFloat(t.rent_amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openDetails(t.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="View Full Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tenant Details Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title="Tenant Overview & Activity">
        {selectedTenant && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Full Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedTenant.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Contact:</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedTenant.email} • {selectedTenant.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Apartment:</span>
                <span className="font-bold text-brand-600">Unit {selectedTenant.apartment_number} ({selectedTenant.building_block} • {selectedTenant.bhk_type})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Apartment Owner:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{selectedTenant.owner_name} ({selectedTenant.owner_phone})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lease Dates:</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedTenant.lease_start_date} to {selectedTenant.lease_end_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monthly Rent:</span>
                <span className="font-bold text-emerald-600">₹{selectedTenant.rent_amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Security Deposit:</span>
                <span className="text-slate-700 dark:text-slate-300">₹{selectedTenant.security_deposit}</span>
              </div>
            </div>

            {/* Complaints filed by this tenant */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Logged Maintenance Tickets ({selectedTenant.complaints?.length || 0})</h4>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {selectedTenant.complaints?.map(c => (
                  <div key={c.id} className="p-2 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{c.complaint_number}</span> - {c.title}
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TenantManagement;
