import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, ArrowLeft, Loader2, Sparkles } from 'lucide-react';

export const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [mockToken, setMockToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return setErr('Please provide your email');

    setErr('');
    setMsg('');
    setMockToken('');
    setIsSubmitting(true);

    const res = await forgotPassword(email);
    setIsSubmitting(false);

    if (res.success) {
      setMsg('A reset token was successfully created for your account.');
      setMockToken(res.resetToken);
    } else {
      setErr(res.error || 'Failed to request reset token.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50  px-4 transition-colors duration-200">
      <div className="w-full max-w-md p-8 rounded-2xl border border-slate-200  bg-white  shadow-xl space-y-6">
        <div className="flex justify-start">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs text-slate-550 hover:text-slate-900  font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to login
          </Link>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Forgot Password</h2>
          <p className="text-xs text-slate-500 ">
            Enter your email and we'll generate a reset token.
          </p>
        </div>

        {err && (
          <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600  text-xs font-medium">
            {err}
          </div>
        )}

        {msg && (
          <div className="p-3.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600  text-xs font-medium">
            {msg}
          </div>
        )}

        {/* Development helper: Mock reset panel */}
        {mockToken && (
          <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-800  text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span>Simulated Email Delivery (Dev Mode)</span>
            </div>
            <p className="leading-relaxed">
              In a live environment, an email would be dispatched. For testing, click the link below to load the password updates page:
            </p>
            <Link
              to={`/reset-password/${mockToken}`}
              className="inline-block mt-1 font-bold text-indigo-600  underline hover:no-underline"
            >
              Reset your password now →
            </Link>
          </div>
        )}

        {!mockToken && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600  uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-450" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200  bg-slate-50  text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/60 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all active:scale-98"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating token...
                </>
              ) : (
                'Generate Reset Link'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
export default ForgotPassword;
