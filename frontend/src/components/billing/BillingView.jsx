import React, { useState, useEffect } from 'react';
import { Receipt, Search, Filter, Download, CreditCard, CheckCircle2, Clock } from 'lucide-react';
import api, { downloadPdfFromApi } from '../../services/api';
import StatusBadge from '../common/StatusBadge';

const BillingView = ({ role = 'tenant' }) => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [notification, setNotification] = useState({ type: '', message: '' });

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bills?status=${statusFilter}`);
      if (res.data.success) {
        setBills(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [statusFilter]);

  const handlePay = async (id, billNumber) => {
    if (!window.confirm(`Simulate payment settlement for bill ${billNumber}?`)) return;

    try {
      const res = await api.post(`/bills/${id}/pay`, {
        paymentMethod: 'simulated',
        remarks: 'Simulated resident online portal payment'
      });
      if (res.data.success) {
        setNotification({ type: 'success', message: `Invoice ${billNumber} settled successfully!` });
        fetchBills();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Payment simulation failed.' });
    }
  };

  const handleDownloadInvoice = async (id, number) => {
    try {
      await downloadPdfFromApi(`/pdf/bill/${id}`, `Invoice-${number}.pdf`);
    } catch (e) {
      alert('Could not download PDF invoice.');
    }
  };

  const totalOutstanding = bills
    .filter(b => b.status === 'Pending' || b.status === 'Overdue')
    .reduce((sum, b) => sum + parseFloat(b.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand-600" />
            Billing Statements & Dues
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review amenity fees, society maintenance charges, and download official PDF tax invoices
          </p>
        </div>

        <div className="p-3.5 bg-brand-50 dark:bg-brand-950/40 rounded-xl border border-brand-200 dark:border-brand-800 text-right">
          <span className="text-[10px] text-brand-700 dark:text-brand-300 font-bold uppercase tracking-wider block">
            Total Outstanding
          </span>
          <span className="text-xl font-extrabold text-brand-700 dark:text-brand-300">
            ₹{totalOutstanding.toFixed(2)}
          </span>
        </div>
      </div>

      {notification.message && (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ type: '', message: '' })} className="font-bold ml-2">✕</button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span className="text-xs font-semibold text-slate-500">Filter Invoices:</span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
        </select>
      </div>

      {/* Bills Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400">Loading statements...</td></tr>
              ) : bills.length === 0 ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400">No invoices on record.</td></tr>
              ) : (
                bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {bill.bill_number}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900 dark:text-white">{bill.title}</div>
                      <div className="text-[11px] text-slate-400">{bill.description || 'Society charge'}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 capitalize">
                      {bill.bill_type?.replace('_', ' ')}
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
                            onClick={() => handlePay(bill.id, bill.bill_number)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm transition-all"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Pay Now
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadInvoice(bill.id, bill.bill_number)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                          title="Download Tax Invoice"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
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
    </div>
  );
};

export default BillingView;
