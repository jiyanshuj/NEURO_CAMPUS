import React, { useState } from 'react';
import { X, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

interface PasswordResetModalProps {
  teacherId: string;
  onClose: () => void;
  onSuccess: () => void;
}
const PasswordResetModal: React.FC<PasswordResetModalProps> = ({ teacherId, onClose, onSuccess }) => {
  const [dark] = useState<boolean>(() => {
    try { return localStorage.getItem('nc-teacher-theme') !== 'light'; } catch { return true; }
  });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear any previous errors
    setError('');

    // Validation checks
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from current password');
      return;
    }

    setLoading(true);

    try {
      const { teacherAuth } = await import('./lib/supabase');
      const result = await teacherAuth.changePassword(teacherId, currentPassword, newPassword);

      if (result.success) {
        onSuccess();
      } else {
        setError(result.error || 'Failed to change password');
      }
    } catch (err) {
      console.error('Password change exception:', err);
      setError('Connection error. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced password validation
  const getPasswordStrength = (password: string) => {
    if (password.length < 6) return { strength: 'weak', color: 'text-red-600', message: 'Too short' };
    if (password.length < 8) return { strength: 'fair', color: 'text-yellow-600', message: 'Fair' };
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { strength: 'strong', color: 'text-green-600', message: 'Strong' };
    }
    return { strength: 'good', color: 'text-blue-600', message: 'Good' };
  };

  const passwordStrength = newPassword ? getPasswordStrength(newPassword) : null;
  const primaryBtn = dark ? 'bg-[#338ced] hover:bg-[#4a9bf2] text-white' : 'bg-slate-900 hover:bg-slate-800 text-white';

  return (
    <div className={`tp-root fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 ${dark ? 'nc-dark' : 'tp-light'}`}>
      <div className="tp-glass tp-card max-w-md w-full rounded-3xl overflow-hidden">

        {/* Header */}
        <div className="border-b border-[color:var(--tp-edge)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="tp-chip w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-[color:var(--tp-text)]">
                <Lock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)]">Password Reset Required</h2>
                <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm">Please update your password to continue</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="tp-chip tp-hover grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)] shrink-0"
              disabled={loading}
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/15 border border-red-500/30 rounded-2xl p-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-red-500 text-sm">{error}</p>
              </div>
            )}

            {/* Current Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-2">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-2xl focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                  required
                  disabled={loading}
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--tp-muted)]"
                  disabled={loading}
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-2xl focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                  minLength={6}
                  required
                  disabled={loading}
                  placeholder="Enter your new password"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--tp-muted)]"
                  disabled={loading}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordStrength && (
                <div className="mt-1.5 text-xs">
                  <span className={`font-medium ${passwordStrength.color}`}>
                    Strength: {passwordStrength.message}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-2xl focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                  minLength={6}
                  required
                  disabled={loading}
                  placeholder="Confirm your new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--tp-muted)]"
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword && (
                <div className="mt-1.5 text-xs">
                  {newPassword === confirmPassword ? (
                    <span className="text-emerald-500 font-medium">✓ Passwords match</span>
                  ) : (
                    <span className="text-red-500 font-medium">✗ Passwords do not match</span>
                  )}
                </div>
              )}
            </div>

            {/* Password Requirements */}
            <div className="tp-chip rounded-2xl p-3.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-text)] mb-2">Password Requirements</h4>
              <ul className="text-xs text-[color:var(--tp-muted)] space-y-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className={`w-3.5 h-3.5 ${newPassword.length >= 6 ? 'text-emerald-500' : 'opacity-40'}`} />
                  At least 6 characters long
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 opacity-60" />
                  Mix of letters and numbers recommended
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 opacity-60" />
                  Different from your current password
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
              className={`w-full h-11 rounded-2xl text-sm font-semibold transition active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${primaryBtn}`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PasswordResetModal;