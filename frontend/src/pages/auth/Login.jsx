import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, Home, UserCheck, Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password, selectedRole);
      // Redirect based on user role
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'owner') navigate('/owner/dashboard');
      else if (user.role === 'tenant') navigate('/tenant/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill seed accounts for testing
  const fillCredentials = (role) => {
    setSelectedRole(role);
    if (role === 'admin') {
      setEmail('admin@greenwood.com');
      setPassword('Password@123');
    } else if (role === 'owner') {
      setEmail('rajesh.owner@greenwood.com');
      setPassword('Password@123');
    } else if (role === 'tenant') {
      setEmail('rahul.tenant@greenwood.com');
      setPassword('Password@123');
    }
  };

  // Simulate Google Sign In
  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      // In development or when OAuth client ID is empty, prompt or simulate with seed user
      const googleEmail = prompt('Enter your Gmail address to verify with Google OAuth:', 'admin@greenwood.com');
      if (!googleEmail) {
        setLoading(false);
        return;
      }
      const user = await googleLogin({
        email: googleEmail,
        googleId: 'goog_' + Math.random().toString(36).substring(2, 10),
        fullName: 'Google Resident'
      });
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'owner') navigate('/owner/dashboard');
      else if (user.role === 'tenant') navigate('/tenant/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Resident & Admin Portal</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Select your portal role to sign in to your dashboard
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl mb-6">
        <button
          type="button"
          onClick={() => handleRoleChange('admin')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            selectedRole === 'admin'
              ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Admin
        </button>

        <button
          type="button"
          onClick={() => handleRoleChange('owner')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            selectedRole === 'owner'
              ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          Owner
        </button>

        <button
          type="button"
          onClick={() => handleRoleChange('tenant')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            selectedRole === 'tenant'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Tenant
        </button>
      </div>

      {/* Role Notice */}
      {selectedRole === 'admin' && (
        <div className="mb-4 p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-2">
          <Shield className="w-4 h-4 shrink-0" />
          <span>Admin accounts are secured via database seed and cannot be publicly registered.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-400 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. resident@greenwood.com"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Password
            </label>
            <Link to="/forgot-password" className="text-[11px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
        >
          {loading ? 'Authenticating...' : `Sign In as ${selectedRole.toUpperCase()}`}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Google OAuth Button */}
      <div className="mt-5">
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          <span className="bg-white dark:bg-slate-900 px-3 text-[11px] text-slate-400 uppercase font-medium">Or continue with</span>
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-2.5 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Sign in with Google OAuth 2.0
        </button>
      </div>

      {/* Demo Quick-Fill Credentials */}
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Demo Seed Quick-Fill:
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => fillCredentials('admin')}
            className="text-[10px] px-2 py-1 rounded bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-950/40 dark:text-purple-300 font-medium"
          >
            Admin (admin@greenwood.com)
          </button>
          <button
            type="button"
            onClick={() => fillCredentials('owner')}
            className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 font-medium"
          >
            Owner (Self-Occupied A-101)
          </button>
          <button
            type="button"
            onClick={() => fillCredentials('tenant')}
            className="text-[10px] px-2 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 font-medium"
          >
            Tenant (rahul.tenant@greenwood.com)
          </button>
        </div>
      </div>

      {/* Registration Link */}
      {selectedRole !== 'admin' && (
        <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          New {selectedRole}?{' '}
          <Link to={`/register?role=${selectedRole}`} className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
            Register for access
          </Link>
        </div>
      )}
    </div>
  );
};

export default Login;
