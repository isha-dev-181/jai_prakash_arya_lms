import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import authorizedFetch from '../utils/apiClient';
import { getBrowserDeviceId } from '../utils/deviceId';
import DivyamLogo from '../components/DivyamLogo';

const getReturnPath = (path) =>
  typeof path === 'string' && path.startsWith('/dashboard/course/')
    ? path
    : '/dashboard/my-courses';

const DeviceApprovalPending = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState(location.state?.deviceStatus || 'pending');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const returnTo = getReturnPath(location.state?.returnTo);

  const checkStatus = useCallback(async () => {
    setChecking(true);
    setError('');

    try {
      const deviceId = encodeURIComponent(getBrowserDeviceId());
      const response = await authorizedFetch(`/device-approval/status?deviceId=${deviceId}`);
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || 'Could not check device approval status.');
      }

      setStatus(result.data?.deviceStatus || 'no_device');
      if (result.data?.approved) {
        navigate(returnTo, { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not check device approval status.');
    } finally {
      setChecking(false);
    }
  }, [navigate, returnTo]);

  useEffect(() => {
    const initialCheck = window.setTimeout(checkStatus, 0);
    const timer = window.setInterval(() => {
      checkStatus();
    }, 10000);
    return () => {
      window.clearTimeout(initialCheck);
      window.clearInterval(timer);
    };
  }, [checkStatus]);

  const requestAgain = async () => {
    setChecking(true);
    setError('');

    try {
      const response = await authorizedFetch('/device-approval/request', {
        method: 'POST',
        body: JSON.stringify({ deviceId: getBrowserDeviceId(), platform: 'web' }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || 'Could not submit an approval request.');
      }

      const approval = result.data?.deviceApproval;
      setStatus(approval?.status || 'pending');
      if (approval?.status === 'approved' && approval?.isActive) {
        navigate(returnTo, { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not submit an approval request.');
    } finally {
      setChecking(false);
    }
  };

  const isRejected = status === 'rejected';

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8FAFC] px-5 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#003375]/[0.04] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#C59B27]/[0.07] blur-3xl" />

      <section className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-[0_24px_70px_rgba(15,23,42,0.12)]">
        <div className="h-1 w-full bg-gradient-to-r from-[#003375] via-[#C59B27] to-[#003375]" />

        <div className="px-7 py-9 sm:px-12 sm:py-11">
          <div className="mb-9 flex items-center justify-center gap-3">
            <DivyamLogo size="w-11 h-11" rounded="rounded-xl" />
            <div className="text-left">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#003375]">
                Divyam Fincap Services
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Learning Portal
              </p>
            </div>
          </div>

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C59B27]/25 bg-[#C59B27]/[0.08] text-[#003375]">
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="6" y="2" width="12" height="20" rx="2" />
              <path d="M10 18h4" />
            </svg>
          </div>

          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A7418]">
            Secure course access
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#003375] sm:text-[27px]">
            {isRejected ? 'Device request rejected' : 'Device deactivated'}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">
            {isRejected
              ? 'This browser was not approved. You can submit a new approval request or return to your courses.'
              : 'This browser needs admin approval before you can access your course. Your approval request has been submitted.'}
          </p>

          {error && (
            <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {isRejected ? (
            <button
              type="button"
              onClick={requestAgain}
              disabled={checking}
              className="mt-7 w-full rounded-xl bg-[#003375] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(0,51,117,0.2)] transition hover:bg-[#002554] disabled:cursor-wait disabled:opacity-60"
            >
              {checking ? 'Submitting...' : 'Request approval again'}
            </button>
          ) : (
            <button
              type="button"
              onClick={checkStatus}
              disabled={checking}
              className="mt-7 w-full rounded-xl bg-[#003375] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(0,51,117,0.2)] transition hover:bg-[#002554] disabled:cursor-wait disabled:opacity-60"
            >
              {checking ? 'Checking...' : 'Check approval status'}
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/dashboard/my-courses')}
            className="mt-5 rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 transition hover:text-[#9A7418]"
          >
            Back to my courses
          </button>
        </div>
      </section>
    </main>
  );
};

export default DeviceApprovalPending;
