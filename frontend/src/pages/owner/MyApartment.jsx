import React, { useState, useEffect } from 'react';
import { Home, Building, Repeat, CheckCircle2, Phone, Calendar, Shield } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';

const MyApartment = () => {
  const { refreshUser } = useAuth();
  const [aptData, setAptData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchApartment = async () => {
    setLoading(true);
    try {
      const res = await api.get('/owners/me/apartment');
      if (res.data.success) {
        setAptData(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApartment();
  }, []);

  const handleModeSwitch = async () => {
    const nextMode = aptData.occupancy_mode === 'self_occupied' ? 'rental' : 'self_occupied';
    setSwitching(true);
    setMessage('');
    setError('');

    try {
      const res = await api.post('/owners/me/switch-mode', { newMode: nextMode });
      if (res.data.success) {
        setMessage(res.data.message);
        await refreshUser();
        fetchApartment();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to switch operating mode.');
    } finally {
      setSwitching(false);
    }
  };

  if (loading || !aptData) {
    return <div className="p-8 text-center text-xs text-slate-400">Loading apartment data...</div>;
  }

  const isSelf = aptData.occupancy_mode === 'self_occupied';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{aptData.building_block}</span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              Apartment Unit {aptData.apartment_number}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={aptData.occupancy_mode} />
              <StatusBadge status={aptData.apartment_status} />
            </div>
          </div>

          <button
            onClick={handleModeSwitch}
            disabled={switching}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all self-start sm:self-auto ${
              isSelf
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Repeat className={`w-4 h-4 ${switching ? 'animate-spin' : ''}`} />
            {isSelf ? 'Switch to Rental Mode' : 'Switch to Self-Occupied Mode'}
          </button>
        </div>

        {message && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Specifications Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-brand-600" />
            Architectural Specifications
          </h3>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Building Block:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{aptData.building_block}</span>
            </div>
            <div className="flex justify-between">
              <span>Floor Level:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{aptData.floor_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Apartment Type:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{aptData.bhk_type}</span>
            </div>
            <div className="flex justify-between">
              <span>Super Built-up Area:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{aptData.square_feet} sq.ft.</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-600" />
            Ownership & Legal Profile
          </h3>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Purchase Date:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {aptData.purchase_date ? new Date(aptData.purchase_date).toLocaleDateString('en-IN') : 'Registered'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Emergency Contact:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{aptData.emergency_contact || 'None listed'}</span>
            </div>
            <div className="flex justify-between">
              <span>Society Membership:</span>
              <span className="font-semibold text-emerald-600">Active & In Good Standing</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyApartment;
