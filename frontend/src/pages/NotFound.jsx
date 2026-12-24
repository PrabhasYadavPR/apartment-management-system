import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 text-center">
      <div className="max-w-md">
        <h1 className="text-7xl font-extrabold text-brand-600">404</h1>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-3">Page Not Found</h2>
        <p className="text-xs text-slate-500 mt-2">
          The apartment management page or resource you requested could not be located.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portal Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
