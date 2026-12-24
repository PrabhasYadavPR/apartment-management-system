import React from 'react';

const StatusBadge = ({ status, type = 'status' }) => {
  if (!status) return null;

  const normalized = String(status).toLowerCase();

  const getStyle = () => {
    switch (normalized) {
      // Positive / Completed / Paid
      case 'paid':
      case 'resolved':
      case 'closed':
      case 'confirmed':
      case 'completed':
      case 'active':
      case 'self_occupied':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';

      // Warning / Pending / In Progress
      case 'pending':
      case 'in progress':
      case 'acknowledged':
      case 'owner_occupied':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';

      // Info / Submitted / Rented / Rental
      case 'submitted':
      case 'rented':
      case 'rental':
      case 'medium':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800';

      // Danger / High / Overdue / Cancelled / Inactive / Vacant
      case 'overdue':
      case 'cancelled':
      case 'emergency':
      case 'high':
      case 'inactive':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';

      case 'low':
      case 'vacant':
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  const getDisplayLabel = () => {
    if (normalized === 'self_occupied') return 'Self Occupied';
    if (normalized === 'owner_occupied') return 'Owner Occupied';
    return status;
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStyle()}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {getDisplayLabel()}
    </span>
  );
};

export default StatusBadge;
