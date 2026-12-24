import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Clock,
  Download,
  FileText,
  UserCheck,
  Building
} from 'lucide-react';
import api, { downloadPdfFromApi } from '../../services/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const ComplaintManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [updateForm, setUpdateForm] = useState({
    status: 'Acknowledged',
    priority: 'Medium',
    assignedStaff: '',
    adminRemarks: '',
    resolutionDetails: '',
    comment: ''
  });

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

  const openUpdateModal = (complaint) => {
    setSelectedComplaint(complaint);
    setUpdateForm({
      status: complaint.status,
      priority: complaint.priority,
      assignedStaff: complaint.assigned_staff || '',
      adminRemarks: complaint.admin_remarks || '',
      resolutionDetails: complaint.resolution_details || '',
      comment: ''
    });
    setIsUpdateModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    try {
      const res = await api.put(`/complaints/${selectedComplaint.id}`, updateForm);
      if (res.data.success) {
        setIsUpdateModalOpen(false);
        setNotification({ type: 'success', message: `Complaint ${selectedComplaint.complaint_number} updated to ${res.data.status}.` });
        fetchComplaints();
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to update complaint.' });
    }
  };

  const handleDownloadPdf = async (id, number) => {
    try {
      await downloadPdfFromApi(`/pdf/complaint/${id}`, `Resolution-Report-${number}.pdf`);
    } catch (e) {
      alert('PDF generation is only available for Resolved or Closed complaints.');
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
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          Maintenance Request & Complaint Administration
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Acknowledge tickets, assign facility personnel, review repair logs, and issue signed completion PDFs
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

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets by ID, issue description, or flat number..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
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
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">Apartment & Resident</th>
                <th className="py-3 px-4">Category & Title</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Assigned Personnel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">Loading complaints...</td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">No complaints matching filter.</td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {c.complaint_number}
                      <span className="block text-[10px] text-slate-400 font-sans font-normal">
                        {new Date(c.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        Unit {c.apartment_number} ({c.building_block})
                      </div>
                      <div className="text-[11px] text-slate-400">{c.resident_name}</div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">{c.category}</span>
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate">{c.title}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {c.assigned_staff || <span className="text-slate-400 italic">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openDetail(c.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details & Timeline"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openUpdateModal(c)}
                          className="px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 font-semibold transition-colors"
                          title="Manage Status"
                        >
                          Update
                        </button>
                        {(c.status === 'Resolved' || c.status === 'Closed') && (
                          <button
                            onClick={() => handleDownloadPdf(c.id, c.complaint_number)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                            title="Download Resolution Report PDF"
                          >
                            <Download className="w-4 h-4" />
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

      {/* Update Status Modal */}
      <Modal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} title={`Update Ticket: ${selectedComplaint?.complaint_number}`}>
        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="Submitted">Submitted</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                value={updateForm.priority}
                onChange={(e) => setUpdateForm({ ...updateForm, priority: e.target.value })}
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Assigned Maintenance Personnel</label>
            <input
              type="text"
              value={updateForm.assignedStaff}
              onChange={(e) => setUpdateForm({ ...updateForm, assignedStaff: e.target.value })}
              placeholder="e.g. Ramesh Plumber / Suresh Electrician"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Admin Remarks / Instructions</label>
            <textarea
              rows={2}
              value={updateForm.adminRemarks}
              onChange={(e) => setUpdateForm({ ...updateForm, adminRemarks: e.target.value })}
              placeholder="Inspection scheduled, parts ordered, etc."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Resolution Details (for Completed PDF)</label>
            <textarea
              rows={2}
              value={updateForm.resolutionDetails}
              onChange={(e) => setUpdateForm({ ...updateForm, resolutionDetails: e.target.value })}
              placeholder="Describe work completed to resolve issue..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsUpdateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Save & Notify Resident
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail & Timeline Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title={`Complaint Ticket: ${selectedComplaint?.complaint_number}`}>
        {selectedComplaint && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Subject:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedComplaint.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-brand-600">{selectedComplaint.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Apartment:</span>
                <span>Unit {selectedComplaint.apartment_number} ({selectedComplaint.building_block})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Resident:</span>
                <span>{selectedComplaint.resident_name} ({selectedComplaint.resident_phone || selectedComplaint.resident_email})</span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 block mb-1">Issue Description:</span>
                <p className="text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                  {selectedComplaint.description}
                </p>
              </div>
            </div>

            {/* Audit Updates Timeline */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Ticket Progress Timeline</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedComplaint.updates?.map((u) => (
                  <div key={u.id} className="p-2 border border-slate-100 dark:border-slate-800 rounded-lg text-xs">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>By: {u.updated_by_name} ({u.updated_by_role})</span>
                      <span>{new Date(u.created_at).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                      Status changed to: {u.new_status}
                    </div>
                    {u.comment && <p className="text-slate-500 mt-0.5">{u.comment}</p>}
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

export default ComplaintManagement;
