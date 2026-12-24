import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Plus,
  Download,
  CheckCircle2,
  DollarSign,
  Calendar,
  Building,
  CreditCard
} from 'lucide-react';
import api, { downloadPdfFromApi } from '../../services/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const BillingManagement = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [residents, setResidents] = useState([]);
  const [notification, setNotification] = useState({ type: '', message: '' });

  const [createForm, setCreateForm] = useState({
    userId: '',
    apartmentId: '',
    billType: 'maintenance',
    title: '',
    description: '',
    amount: '',
    dueDate: ''
  });

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/bills?search=${encodeURIComponent(search)}&status=${statusFilter}&billType=${typeFilter}`
      );
      if (res.data.success) {
        setBills(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchResidents = async () => {
    try {
      const res = await api.get('/tenants');
      if (res.data.success) {
        setResidents(res.data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchResidents();
  }, []);

  const handleSimulatePayment = async (id, billNumber) => {
    if (!window.confirm(`Simulate receiving payment for Invoice ${billNumber}?`)) return;

    try {
      const res = await api.post(`/bills/${id}/pay`, {
        paymentMethod: 'simulated',
        remarks: 'Admin verified simulated receipt.'
      });
      if (res.data.success) {
        setNotification({ type: 'success', message: `Invoice ${billNumber} successfully marked as PAID.` });
        fetchBills();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Payment simulation failed.' });
    }
  };

  const handleDownloadInvoice = async (id, billNumber) => {
    try {
      await downloadPdfFromApi(`/pdf/bill/${id}`, `Invoice-${billNumber}.pdf`);
    } catch (e) {
      alert('Failed to generate invoice PDF.');
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/bills', createForm);
      if (res.data.success) {
        setIsCreateModalOpen(false);
        setNotification({ type: 'success', message: 'Invoice issued successfully.' });
        fetchBills();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to issue bill.' });
    }
  };

  const handleSelectResident = (e) => {
    const selectedId = e.target.value;
    const resident = residents.find(r => String(r.user_id) === String(selectedId));
    if (resident) {
      setCreateForm({
        ...createForm,
        userId: resident.user_id,
        apartmentId: resident.apartment_id
      });
    } else {
      setCreateForm({ ...createForm, userId: selectedId, apartmentId: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand-600" />
            Billing & Invoices Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track amenity booking charges, society maintenance, and simulate resident payment settlements
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="self-start sm:self-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-brand-500/20 flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          Issue Custom Bill
        </button>
      </div>

      {notification.message && (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ type: '', message: '' })} className="font-bold ml-2">✕</button>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice number, title, or resident..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Payment Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Categories</option>
            <option value="amenity_booking">Amenity Booking</option>
            <option value="maintenance">Society Maintenance</option>
            <option value="utility">Utilities</option>
          </select>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Resident & Flat</th>
                <th className="py-3 px-4">Description / Type</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">Loading billing statements...</td>
                </tr>
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">No invoices found.</td>
                </tr>
              ) : (
                bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {bill.bill_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">Unit {bill.apartment_number}</div>
                      <div className="text-[11px] text-slate-400">{bill.full_name}</div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate">{bill.title}</div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        {bill.bill_type === 'amenity_booking' ? `Amenity: ${bill.amenity_name || 'Booking'}` : bill.bill_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white text-sm">
                      ₹{parseFloat(bill.amount).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {bill.due_date}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={bill.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {bill.status === 'Pending' && (
                          <button
                            onClick={() => handleSimulatePayment(bill.id, bill.bill_number)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold text-[11px] transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadInvoice(bill.id, bill.bill_number)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Download Tax Invoice PDF"
                        >
                          <Download className="w-4 h-4" />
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

      {/* Create Custom Bill Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Generate New Invoice">
        <form onSubmit={handleCreateBill} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Select Resident / Apartment *</label>
            <select
              required
              value={createForm.userId}
              onChange={handleSelectResident}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select a resident...</option>
              {residents.map((r) => (
                <option key={r.id} value={r.user_id}>
                  Unit {r.apartment_number} - {r.full_name} ({r.email})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Bill Category</label>
              <select
                value={createForm.billType}
                onChange={(e) => setCreateForm({ ...createForm, billType: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="maintenance">Society Maintenance</option>
                <option value="utility">Utilities / Electricity</option>
                <option value="amenity_booking">Amenity Extra Charge</option>
                <option value="other">Special Society Fund</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={createForm.amount}
                onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
                placeholder="3500.00"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Invoice Title *</label>
            <input
              type="text"
              required
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              placeholder="e.g. Monthly Society Maintenance - November 2026"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Due Date *</label>
            <input
              type="date"
              required
              value={createForm.dueDate}
              onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BillingManagement;
