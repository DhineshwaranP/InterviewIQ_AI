import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export const VerifyEmail = () => {
  const { token } = useParams();
  const { verifyEmail } = useAuth();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    const performVerification = async () => {
      if (token) {
        const res = await verifyEmail(token);
        setVerifying(false);
        if (res.success) {
          setSuccess(true);
        } else {
          setErrMsg(res.error || 'Failed to verify email.');
        }
      }
    };
    performVerification();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50  px-4 transition-colors duration-200">
      <div className="w-full max-w-md p-8 rounded-2xl border border-slate-200  bg-white  shadow-xl text-center space-y-6">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500 text-white font-bold text-2xl shadow-lg shadow-blue-500/20">
          IM
        </div>

        {verifying ? (
          <div className="space-y-3">
            <Loader2 className="h-10 w-10 animate-spin text-blue-500 mx-auto" />
            <h3 className="text-lg font-bold">Verifying Email</h3>
            <p className="text-xs text-slate-550 ">
              Please wait while we confirm your email verification link...
            </p>
          </div>
        ) : success ? (
          <div className="space-y-4">
            <CheckCircle2 className="h-14 w-14 text-blue-500 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold">Email Verified!</h3>
            <p className="text-xs text-slate-550 ">
              Thank you! Your email has been verified. You can now use all features of the dashboard.
            </p>
            <Link
              to="/"
              className="block w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs transition-all shadow-lg shadow-blue-500/25"
            >
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <XCircle className="h-14 w-14 text-rose-500 mx-auto" />
            <h3 className="text-lg font-bold text-rose-600 ">Verification Failed</h3>
            <p className="text-xs text-slate-550 ">
              {errMsg || 'The verification link is invalid or has expired.'}
            </p>
            <Link
              to="/login"
              className="block w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200   font-bold text-xs transition-all"
            >
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
export default VerifyEmail;
