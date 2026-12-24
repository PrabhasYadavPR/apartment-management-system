import React, { useState, useEffect } from 'react';
import { AlertCircle, Plus, Search, Filter, Download, Eye, CheckCircle2, Clock } from 'lucide-react';
import api, { downloadPdfFromApi } from '../../services/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [formData, setFormData] = useState({
    category: 'Plumbing',
    title: '',
    description: '',
    priority: 'Medium'
  });
  const [attachment, setAttachment] = useState(null);
  const [notification, setNotification] = useState({ type: '', message: '' });

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/complaints?search=${encodeURIComponent(search)}&status=${statusFilter}&category=${categoryFilter}&priority=${priorityFilter}`
      );
      if (res.data.success) {
        setComplaints(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [search, statusFilter, categoryFilter, priorityFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('category', formData.category);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('priority', formData.priority);
    if (attachment) data.append('attachment', attachment);

    try {
      const res = await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setIsModalOpen(false);
        setNotification({ type: 'success', message: 'Complaint registered and acknowledged by facility desk.' });
        fetchComplaints();
        setFormData({ category: 'Plumbing', title: '', description: '', priority: 'Medium' });
        setAttachment(null);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to submit complaint.' });
    }
  };

  const handleDownloadPdf = async (id, number) => {
    try {
      await downloadPdfFromApi(`/pdf/complaint/${id}`, `Resolution-Report-${number}.pdf`);
    } catch (e) {
      alert('Completion PDF is only generated after ticket is marked as Resolved or Closed.');
    }
  };

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.data.success) {
        setSelectedComplaint(res.data.data);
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
            <AlertCircle className="w-5 h-5 text-rose-600" />
            My Maintenance Complaints
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Submit service requests, monitor facility technician dispatch, and download resolution reports
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="self-start sm:self-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          Raise Maintenance Request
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

      {/* Filter and Search Bar with Priority Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets by ID, title, or description..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Emergency">Emergency</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Categories</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
            <option value="Housekeeping">Housekeeping</option>
            <option value="Security">Security</option>
            <option value="Water supply">Water supply</option>
            <option value="Other maintenance issues">Other</option>
          </select>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Ticket Ref</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Issue Summary</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Assigned Personnel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400">Loading complaints...</td></tr>
              ) : complaints.length === 0 ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400">No complaints matching filter criteria.</td></tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {c.complaint_number}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      {c.category}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="font-semibold text-slate-900 dark:text-white">{c.title}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{c.description}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {c.assigned_staff || 'Queued for assignment'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openDetail(c.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Progress & Remarks"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {(c.status === 'Resolved' || c.status === 'Closed') && (
                          <button
                            onClick={() => handleDownloadPdf(c.id, c.complaint_number)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold flex items-center gap-1 text-[11px]"
                            title="Download Completed Report PDF"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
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

      {/* Raise Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Raise Maintenance Complaint">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Security">Security</option>
                <option value="Water supply">Water supply</option>
                <option value="Other maintenance issues">Other maintenance issues</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority Level</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Summary Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Geyser switch sparking"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Detailed Description *</label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain what happened and location inside flat..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Attach Photo (Optional)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setAttachment(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>

      {/* Ticket Details & Audit Timeline Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title={`Ticket: ${selectedComplaint?.complaint_number}`}>
        {selectedComplaint && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <StatusBadge status={selectedComplaint.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-bold text-brand-600">{selectedComplaint.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Staff:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedComplaint.assigned_staff || 'Not yet dispatched'}</span>
              </div>
              {selectedComplaint.admin_remarks && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 block mb-0.5">Admin Remarks:</span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">{selectedComplaint.admin_remarks}</p>
                </div>
              )}
              {selectedComplaint.resolution_details && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-800 dark:text-emerald-300 border border-emerald-200">
                  <span className="font-bold block">Resolution Details:</span>
                  <p>{selectedComplaint.resolution_details}</p>
                </div>
              )}
            </div>

            {/* Audit updates */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">History & Updates</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {selectedComplaint.updates?.map((u) => (
                  <div key={u.id} className="p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Update by {u.updated_by_name}</span>
                      <span>{new Date(u.created_at).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      New Status: {u.new_status}
                    </div>
                    {u.comment && <div className="text-slate-500 mt-0.5">{u.comment}</div>}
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

export default MyComplaints;
