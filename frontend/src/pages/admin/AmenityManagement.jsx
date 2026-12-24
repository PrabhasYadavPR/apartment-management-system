import React, { useState, useEffect } from 'react';
import { Sparkles, Edit2, Clock, CheckCircle2, XCircle, DollarSign, Users } from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';

const AmenityManagement = () => {
  const [amenities, setAmenities] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedAmenity, setSelectedAmenity] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    bookingPrice: 0,
    capacity: 1,
    bookingRules: '',
    isActive: true
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [amenitiesRes, slotsRes] = await Promise.all([
        api.get('/amenities'),
        api.get('/amenities/playground-slots')
      ]);

      if (amenitiesRes.data.success) setAmenities(amenitiesRes.data.data);
      if (slotsRes.data.success) setSlots(slotsRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openEdit = (amenity) => {
    setSelectedAmenity(amenity);
    setFormData({
      name: amenity.name,
      description: amenity.description,
      bookingPrice: amenity.booking_price,
      capacity: amenity.capacity,
      bookingRules: amenity.booking_rules,
      isActive: Boolean(amenity.is_active)
    });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedAmenity) return;

    try {
      const res = await api.put(`/amenities/${selectedAmenity.id}`, formData);
      if (res.data.success) {
        setIsEditModalOpen(false);
        setNotification({ type: 'success', message: `${selectedAmenity.name} settings updated successfully.` });
        fetchData();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to update amenity.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-600" />
          Amenities & Playground Slots Management
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure rates, capacity restrictions, booking rules, and daily playground schedule
        </p>
      </div>

      {notification.message && (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ type: '', message: '' })} className="font-bold ml-2">✕</button>
        </div>
      )}

      {/* 5 Amenities Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {amenities.map((amenity) => (
          <div
            key={amenity.id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{amenity.name}</h3>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-1 ${
                    amenity.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  }`}>
                    {amenity.is_active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {amenity.is_active ? 'Active & Bookable' : 'Disabled for Maintenance'}
                  </span>
                </div>
                <button
                  onClick={() => openEdit(amenity)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {amenity.description}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Booking Fee</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    ₹{parseFloat(amenity.booking_price).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Max Capacity</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {amenity.capacity} People
                  </span>
                </div>
              </div>

              {amenity.booking_rules && (
                <div className="mt-3 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-[11px] text-slate-500">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Rules: </span>
                  {amenity.booking_rules}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Playground Slots Fixed Schedule Box */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Playground Daily Schedule Slots</h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          The sports playground enforces exactly three slots per day with database-enforced concurrency locks to prevent double-booking.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {slots.map((slot) => (
            <div key={slot.id} className="p-4 rounded-xl border border-teal-500/20 bg-teal-50/30 dark:bg-teal-950/20 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Slot {slot.id}</span>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{slot.slot_name}</h4>
              </div>
              <div className="mt-3 text-xs text-slate-600 dark:text-slate-300 font-medium">
                Time: {slot.start_time} to {slot.end_time}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Amenity Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Configure ${selectedAmenity?.name}`}>
        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Amenity Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Booking Price (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.bookingPrice}
                onChange={(e) => setFormData({ ...formData, bookingPrice: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Capacity Limit</label>
              <input
                type="number"
                required
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Booking Rules & Guidelines</label>
            <textarea
              rows={2}
              value={formData.bookingRules}
              onChange={(e) => setFormData({ ...formData, bookingRules: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isActiveCheck"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-brand-600 rounded"
            />
            <label htmlFor="isActiveCheck" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Amenity is active and open for bookings
            </label>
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
              Save Configuration
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AmenityManagement;
