import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Shield,
  Sparkles,
  AlertCircle,
  Receipt,
  Users,
  CheckCircle2,
  ArrowRight,
  Clock,
  Waves,
  Dumbbell
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">Greenwood Heights</span>
              <span className="block text-[10px] text-teal-600 dark:text-teal-400 font-semibold tracking-wider uppercase">Apartment Management System</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm shadow-brand-500/20 transition-all flex items-center gap-1.5"
            >
              Resident Portal <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 px-6 lg:pt-24 lg:pb-28">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            Enterprise Full-Stack DBMS Architecture
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight sm:leading-tight">
            Modern Apartment & <span className="bg-gradient-to-r from-brand-600 to-teal-500 bg-clip-text text-transparent">Society Living</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A comprehensive, multi-role residential management portal engineered for seamless owner operations, tenant services, maintenance ticketing, playground slot reservations, and automated PDF billing.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-lg shadow-brand-500/25 transition-all flex items-center gap-2"
            >
              Open Resident Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              Register New Flat
            </Link>
          </div>

          {/* Quick Portal Switcher Pills */}
          <div className="mt-12 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm inline-flex flex-wrap justify-center gap-3 max-w-3xl">
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold hover:scale-105 transition-transform"
            >
              <Shield className="w-4 h-4" />
              Admin Portal
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold hover:scale-105 transition-transform"
            >
              <Users className="w-4 h-4" />
              Owner Portal (Self & Rental)
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:scale-105 transition-transform"
            >
              <CheckCircle2 className="w-4 h-4" />
              Tenant Portal
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Amenities Highlight */}
      <section className="py-16 px-6 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              5 Apartment Amenities
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Reserved with real-time MySQL concurrency locking and duplicate booking prevention
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Function Hall */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-card-hover transition-all">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Function Hall</h3>
              <p className="text-xs text-slate-500 mt-1">Banquet hall for private parties & family gatherings.</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Capacity: 150</span>
                <span className="font-bold text-brand-600">₹5,000 / day</span>
              </div>
            </div>

            {/* Clubhouse */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-card-hover transition-all">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Clubhouse</h3>
              <p className="text-xs text-slate-500 mt-1">Indoor games, lounge seating, and conference space.</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Capacity: 50</span>
                <span className="font-bold text-brand-600">₹1,500 / day</span>
              </div>
            </div>

            {/* Playground */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border-2 border-teal-500/50 shadow-md hover:shadow-card-hover transition-all relative">
              <span className="absolute -top-2.5 right-4 bg-teal-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                3 Fixed Slots
              </span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Playground Turf</h3>
              <p className="text-xs text-slate-500 mt-1">Morning (6-10 AM), Afternoon (10 AM-2 PM), Evening (4-8 PM).</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Capacity: 30</span>
                <span className="font-bold text-teal-600">₹200 / slot</span>
              </div>
            </div>

            {/* Gym */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-card-hover transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Dumbbell className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Fitness Gym</h3>
              <p className="text-xs text-slate-500 mt-1">Cardio machines, free weights, and cross-fit equipment.</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Capacity: 25</span>
                <span className="font-bold text-brand-600">₹100 / day</span>
              </div>
            </div>

            {/* Swimming Pool */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-card-hover transition-all">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3">
                <Waves className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Swimming Pool</h3>
              <p className="text-xs text-slate-500 mt-1">Temperature controlled pool with certified lifeguards.</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Capacity: 20</span>
                <span className="font-bold text-brand-600">₹150 / day</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
        <p>© 2026 Greenwood Heights Apartment Management System. Built for College DBMS Demonstration.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
