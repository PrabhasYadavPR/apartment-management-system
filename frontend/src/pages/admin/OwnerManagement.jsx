import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Filter,
  CheckCircle,
  AlertCircle,
  Building,
  Phone,
  Mail,
  Home
} from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const OwnerManagement = () => {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [apartments, setApartments] = useState([]);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    apartmentId: '',
    occupancyMode: 'self_occupied',
    emergencyContact: '',
    purchaseDate: ''
  });

  const [notification, setNotification] = useState({ type: '', message: '' });

  const fetchOwners = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/owners?search=${encodeURIComponent(search)}&mode=${modeFilter}`);
      if (res.data.success) {
        setOwners(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableApartments = async () => {
    try {
      const res = await api.get('/apartments/available?forRole=owner');
      if (res.data.success) {
        setApartments(res.data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, [search, modeFilter]);

  useEffect(() => {
    fetchAvailableApartments();
  }, []);

  const handleCreateOwner = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/owners', formData);
      if (res.data.success) {
        setIsAddModalOpen(false);
        setNotification({ type: 'success', message: 'Owner registered and assigned successfully.' });
        fetchOwners();
        fetchAvailableApartments();
        setFormData({
          fullName: '',
          email: '',
          password: '',
          phone: '',
          apartmentId: '',
          occupancyMode: 'self_occupied',
          emergencyContact: '',
          purchaseDate: ''
        });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to create owner.' });
    }
  };

  const handleUpdateOwner = async (e) => {
    e.preventDefault();
    if (!selectedOwner) return;

    try {
      const res = await api.put(`/owners/${selectedOwner.id}`, formData);
      if (res.data.success) {
        setIsEditModalOpen(false);
        setNotification({ type: 'success', message: 'Owner details updated successfully.' });
        fetchOwners();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to update owner.' });
    }
  };

  const handleDeleteOwner = async (id, name) => {
    if (!window.confirm(`Are you sure you want to deactivate and remove owner record for "${name}"?`)) {
      return;
    }

    try {
      const res = await api.delete(`/owners/${id}`);
      if (res.data.success) {
        setNotification({ type: 'success', message: 'Owner record removed successfully.' });
        fetchOwners();
        fetchAvailableApartments();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to delete owner.' });
    }
  };

  const openEditModal = (owner) => {
    setSelectedOwner(owner);
    setFormData({
      fullName: owner.full_name,
      phone: owner.phone || '',
      apartmentId: owner.apartment_id || '',
      occupancyMode: owner.occupancy_mode,
      emergencyContact: owner.emergency_contact || '',
      purchaseDate: owner.purchase_date || '',
      isActive: owner.is_active
    });
    setIsEditModalOpen(true);
  };

  const openViewModal = (owner) => {
    setSelectedOwner(owner);
    setIsViewModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-600" />
            Apartment Owner Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Complete administration of flat owners, unit assignments, and occupancy modes
          </p>
        </div>
        <button
          onClick={() => {
            fetchAvailableApartments();
            setIsAddModalOpen(true);
          }}
          className="self-start sm:self-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-brand-500/20 flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add New Owner
        </button>
      </div>

      {/* Notifications */}
      {notification.message && (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
          notification.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ type: '', message: '' })} className="font-bold ml-2">✕</button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by owner name, email, phone, or flat number..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Operating Modes</option>
            <option value="self_occupied">Self-Occupied</option>
            <option value="rental">Rental Mode</option>
          </select>
        </div>
      </div>

      {/* Owners Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Owner Profile</th>
                <th className="py-3 px-4">Assigned Unit</th>
                <th className="py-3 px-4">Operating Mode</th>
                <th className="py-3 px-4">Active Tenants</th>
                <th className="py-3 px-4">Purchase Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    Loading owner records...
                  </td>
                </tr>
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    No owners found matching your criteria.
                  </td>
                </tr>
              ) : (
                owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        {owner.full_name}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{owner.email}</span>
                        <span>•</span>
                        <span>{owner.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {owner.apartment_number ? (
                        <div className="flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-brand-600" />
                          <span>{owner.apartment_number} ({owner.building_block})</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={owner.occupancy_mode} />
                    </td>
                    <td className="py-3.5 px-4">
                      {owner.occupancy_mode === 'rental' ? (
                        <span className="font-semibold text-brand-600 dark:text-brand-400">
                          {owner.active_tenants_count || 0} Leased
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">N/A (Self)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {owner.purchase_date ? new Date(owner.purchase_date).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openViewModal(owner)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(owner)}
                          title="Edit Owner"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOwner(owner.id, owner.full_name)}
                          title="Delete / Deactivate"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Owner Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Register New Flat Owner">
        <form onSubmit={handleCreateOwner} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. Ramesh Chandra"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="owner@example.com"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Temporary Password *</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Assign Apartment *</label>
              <select
                required
                value={formData.apartmentId}
                onChange={(e) => setFormData({ ...formData, apartmentId: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Select an available flat...</option>
                {apartments.map((apt) => (
                  <option key={apt.id} value={apt.id}>
                    {apt.apartment_number} ({apt.building_block} • {apt.bhk_type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Occupancy Mode</label>
              <select
                value={formData.occupancyMode}
                onChange={(e) => setFormData({ ...formData, occupancyMode: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="self_occupied">Self-Occupied</option>
                <option value="rental">Rental Mode</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Purchase Date</label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Register Owner
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Owner Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit Owner - ${selectedOwner?.full_name}`}>
        <form onSubmit={handleUpdateOwner} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Occupancy Mode</label>
              <select
                value={formData.occupancyMode}
                onChange={(e) => setFormData({ ...formData, occupancyMode: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="self_occupied">Self-Occupied</option>
                <option value="rental">Rental Mode</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* View Owner Details Modal */}
      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Owner Details & Occupancy Profile">
        {selectedOwner && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedOwner.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{selectedOwner.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{selectedOwner.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Apartment:</span>
                <span className="font-bold text-brand-600">Unit {selectedOwner.apartment_number} ({selectedOwner.building_block})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Operating Mode:</span>
                <StatusBadge status={selectedOwner.occupancy_mode} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OwnerManagement;
