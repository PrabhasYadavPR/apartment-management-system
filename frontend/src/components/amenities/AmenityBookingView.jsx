import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Clock,
  Sparkles,
  Download,
  XCircle,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Building
} from 'lucide-react';
import api, { downloadPdfFromApi } from '../../services/api';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';

const AmenityBookingView = ({ role = 'tenant' }) => {
  const [amenities, setAmenities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0] // tomorrow
  );

  const [playgroundSlots, setPlaygroundSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [purpose, setPurpose] = useState('');
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [isDateAvailable, setIsDateAvailable] = useState(true);

  const [notification, setNotification] = useState({ type: '', message: '' });
  const [bookingInProgress, setBookingInProgress] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [amenitiesRes, bookingsRes] = await Promise.all([
        api.get('/amenities'),
        api.get('/bookings')
      ]);

      if (amenitiesRes.data.success) setAmenities(amenitiesRes.data.data);
      if (bookingsRes.data.success) setBookings(bookingsRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // When amenity or date changes in modal, check slot availability
  useEffect(() => {
    if (!selectedAmenity || !selectedDate) return;

    const checkSlots = async () => {
      try {
        const res = await api.get(`/bookings/check-availability?amenityId=${selectedAmenity.id}&date=${selectedDate}`);
        if (res.data.success) {
          if (res.data.isPlayground) {
            setPlaygroundSlots(res.data.slots);
            const firstAvailable = res.data.slots.find(s => s.isAvailable);
            setSelectedSlotId(firstAvailable ? firstAvailable.id : null);
          } else {
            setIsDateAvailable(res.data.isAvailable);
            setAvailabilityMessage(
              res.data.isAvailable
                ? 'Date is available for reservation.'
                : 'Amenity is fully booked or reserved on this date. Please pick another date.'
            );
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    checkSlots();
  }, [selectedAmenity, selectedDate]);

  const openBookModal = (amenity) => {
    setSelectedAmenity(amenity);
    setSelectedSlotId(null);
    setPurpose('');
    setIsBookModalOpen(true);
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!selectedAmenity) return;

    const isPlayground = selectedAmenity.name.toLowerCase().includes('playground') || selectedAmenity.id === 3;
    if (isPlayground && !selectedSlotId) {
      alert('Please select an available playground slot.');
      return;
    }

    setBookingInProgress(true);
    try {
      const res = await api.post('/bookings', {
        amenityId: selectedAmenity.id,
        bookingDate: selectedDate,
        playgroundSlotId: isPlayground ? selectedSlotId : null,
        purpose
      });

      if (res.data.success) {
        setIsBookModalOpen(false);
        setNotification({
          type: 'success',
          message: `Booking confirmed! Ref: ${res.data.data.bookingNumber}. An invoice has been automatically added to your billing tab.`
        });
        fetchData();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Booking reservation failed.'
      });
    } finally {
      setBookingInProgress(false);
    }
  };

  const handleCancelBooking = async (id, number) => {
    if (!window.confirm(`Cancel reservation ${number}?`)) return;

    try {
      const res = await api.post(`/bookings/${id}/cancel`);
      if (res.data.success) {
        setNotification({ type: 'success', message: `Booking ${number} cancelled.` });
        fetchData();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to cancel booking.' });
    }
  };

  const handleDownloadPass = async (id, number) => {
    try {
      await downloadPdfFromApi(`/pdf/booking/${id}`, `Pass-${number}.pdf`);
    } catch (e) {
      alert('Could not download booking pass.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-teal-600" />
          Amenity Reservations & Facility Desk
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Reserve society amenities online. The playground features 3 fixed slots daily with anti-duplicate booking prevention.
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {amenities.map((amenity) => {
          const isPlayground = amenity.name.toLowerCase().includes('playground') || amenity.id === 3;
          return (
            <div
              key={amenity.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                isPlayground
                  ? 'border-teal-500/50 shadow-md ring-1 ring-teal-500/20'
                  : 'border-slate-200/80 dark:border-slate-800 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    {isPlayground ? '3 Slots / Day' : 'Daily Pass'}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    ₹{parseFloat(amenity.booking_price).toFixed(0)}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{amenity.name}</h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{amenity.description}</p>
                <div className="mt-2 text-[10px] text-slate-400">Capacity: {amenity.capacity} people</div>
              </div>

              <button
                onClick={() => openBookModal(amenity)}
                disabled={!amenity.is_active}
                className="mt-4 w-full py-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                {amenity.is_active ? 'Reserve Now' : 'Under Maintenance'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Booking History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Facility Reservations</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4">Amenity</th>
                <th className="py-3 px-4">Reservation Date & Slot</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-400">Loading reservations...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-400">No bookings made yet.</td></tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {b.booking_number}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      {b.amenity_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      <div className="font-medium">{b.booking_date}</div>
                      {b.slot_name && (
                        <div className="text-[11px] text-teal-600 font-semibold">{b.slot_name}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      ₹{parseFloat(b.total_price).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleDownloadPass(b.id, b.booking_number)}
                          className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          title="Download Booking Pass"
                        >
                          <Download className="w-3.5 h-3.5" /> Pass PDF
                        </button>
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(b.id, b.booking_number)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Cancel Booking"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reservation Modal with Playground Slots */}
      <Modal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} title={`Reserve: ${selectedAmenity?.name}`}>
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Select Date *</label>
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* PLAYGROUND SLOTS SELECTION */}
          {selectedAmenity && (selectedAmenity.name.toLowerCase().includes('playground') || selectedAmenity.id === 3) ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  Select Playground Slot (Max 1 per day)
                </label>
              </div>

              <div className="space-y-2 mt-2">
                {playgroundSlots.map((slot) => {
                  const isAvailable = slot.isAvailable;
                  const isSelected = selectedSlotId === slot.id;

                  return (
                    <div
                      key={slot.id}
                      onClick={() => {
                        if (isAvailable) setSelectedSlotId(slot.id);
                      }}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                        !isAvailable
                          ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                          : isSelected
                          ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/20 cursor-pointer'
                          : 'bg-white dark:bg-slate-800 border-slate-200 hover:border-slate-300 cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{slot.slot_name}</span>
                          {isSelected && <span className="text-[10px] text-teal-600 font-bold bg-teal-100 px-1.5 py-0.5 rounded">Selected</span>}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Timing: {slot.start_time} - {slot.end_time}
                        </div>
                      </div>

                      <div>
                        {isAvailable ? (
                          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Available
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                            Already Booked
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className={`p-3 rounded-xl border text-xs ${
                isDateAvailable ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {availabilityMessage || 'Checking date reservation status...'}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Purpose / Note</label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Birthday Celebration / Cricket Match"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs flex justify-between items-center">
            <span className="text-slate-500">Booking Fee:</span>
            <span className="text-base font-extrabold text-brand-600">
              ₹{selectedAmenity ? parseFloat(selectedAmenity.booking_price).toFixed(2) : '0.00'}
            </span>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsBookModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={bookingInProgress || !isDateAvailable}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              {bookingInProgress ? 'Reserving...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AmenityBookingView;
