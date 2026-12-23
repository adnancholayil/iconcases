'use client';

import { useState } from 'react';
import { RotateCcw, XCircle, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { submitCancelRequest, submitReturnRequest, verifyOrderPayment } from '@/lib/api';

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Selected wrong phone model / color',
  'Delivery taking too long',
  'Changed my mind',
  'Other',
];

const RETURN_REASONS = [
  'Wrong item or wrong model delivered',
  'Product arrived damaged / defective',
  'Quality not as expected',
  'Want a different color / model',
  'Other',
];

export default function OrderRequestBox({ order, phone = '', onOrderUpdated }) {
  const [mode, setMode] = useState(''); // '' | 'cancel' | 'return'
  const [reqType, setReqType] = useState('return');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifyingPay, setVerifyingPay] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!order) return null;

  const isConfirmed = order.status === 'Confirmed';
  const isDelivered = order.status === 'Delivered';
  const windowDays = typeof order.returnWindowDays === 'number' ? order.returnWindowDays : 7;
  const deliveredDate = order.deliveredAt || order.updatedAt || order.createdAt;
  const daysElapsed = (Date.now() - new Date(deliveredDate).getTime()) / (1000 * 60 * 60 * 24);
  const withinReturnWindow = isDelivered && daysElapsed <= windowDays;

  const cancelStatus = order.cancelRequest?.status || 'none';
  const returnStatus = order.returnRequest?.status || 'none';
  const needsPayVerify =
    order.paymentGateway === 'phonepe' && order.paymentStatus === 'Pending';

  const handleVerifyPayment = async () => {
    setError('');
    setSuccess('');
    setVerifyingPay(true);
    try {
      const res = await verifyOrderPayment(order.orderNumber, phone);
      onOrderUpdated?.(res.data);
      setSuccess(`Verified payment status: ${res.data?.paymentStatus}`);
    } catch (err) {
      setError(err.message || 'Could not verify payment status right now.');
    } finally {
      setVerifyingPay(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) {
      setError('Please choose a reason.');
      return;
    }
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res =
        mode === 'cancel'
          ? await submitCancelRequest(order.orderNumber, { phone, reason, note })
          : await submitReturnRequest(order.orderNumber, {
              phone,
              type: reqType,
              reason,
              note,
            });
      onOrderUpdated?.({ ...res.data, returnWindowDays: windowDays });
      setSuccess(
        mode === 'cancel'
          ? 'Cancellation request submitted. Our team will review shortly.'
          : `${reqType === 'exchange' ? 'Exchange' : 'Return'} request submitted.`
      );
      setMode('');
      setReason('');
      setNote('');
    } catch (err) {
      setError(err.message || 'Could not submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!needsPayVerify && !isConfirmed && !isDelivered && cancelStatus === 'none' && returnStatus === 'none') {
    return null;
  }

  return (
    <div className="pt-4 border-t border-[#e0e6dd] space-y-3 text-xs">
      {needsPayVerify && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center justify-between gap-2">
          <span className="text-amber-900 font-medium">
            Online payment verification pending
          </span>
          <button
            type="button"
            onClick={handleVerifyPayment}
            disabled={verifyingPay}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-900 text-white text-[11px] font-medium hover:bg-amber-800 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${verifyingPay ? 'animate-spin' : ''}`} />
            <span>{verifyingPay ? 'Checking...' : 'Check Status'}</span>
          </button>
        </div>
      )}

      {cancelStatus !== 'none' && (
        <div className="rounded-xl bg-[#f5f7f4] border border-[#dfe5dd] p-3 space-y-1">
          <p className="font-semibold text-[#111311] capitalize">
            Cancellation request: {cancelStatus}
          </p>
          {order.cancelRequest?.reason && (
            <p className="text-[#5e645c]">Reason: {order.cancelRequest.reason}</p>
          )}
          {order.cancelRequest?.adminNote && (
            <p className="text-forest">Studio note: {order.cancelRequest.adminNote}</p>
          )}
        </div>
      )}

      {returnStatus !== 'none' && (
        <div className="rounded-xl bg-[#f5f7f4] border border-[#dfe5dd] p-3 space-y-1">
          <p className="font-semibold text-[#111311] capitalize">
            {order.returnRequest?.type || 'return'} request: {returnStatus}
          </p>
          {order.returnRequest?.reason && (
            <p className="text-[#5e645c]">Reason: {order.returnRequest.reason}</p>
          )}
          {order.returnRequest?.adminNote && (
            <p className="text-forest">Studio note: {order.returnRequest.adminNote}</p>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {!mode && (
        <div className="flex flex-wrap gap-2">
          {isConfirmed && cancelStatus === 'none' && (
            <button
              type="button"
              onClick={() => {
                setMode('cancel');
                setReason('');
                setError('');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#d6dcd4] text-[#454b44] hover:border-rose-300 hover:text-rose-700 font-medium transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Request Cancellation</span>
            </button>
          )}

          {withinReturnWindow && returnStatus === 'none' && (
            <button
              type="button"
              onClick={() => {
                setMode('return');
                setReason('');
                setError('');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#d6dcd4] text-[#111311] hover:border-forest hover:text-forest font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Return / Exchange ({windowDays}-day policy)</span>
            </button>
          )}
        </div>
      )}

      {mode && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#d6dcd4] bg-white p-3.5 space-y-3">
          <p className="font-semibold text-[#111311]">
            {mode === 'cancel' ? 'Request Order Cancellation' : 'Request Return or Exchange'}
          </p>

          {mode === 'return' && (
            <div className="flex gap-2">
              {['return', 'exchange'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReqType(t)}
                  className={`flex-1 py-1.5 rounded-full text-[11.5px] font-medium capitalize border ${
                    reqType === t
                      ? 'bg-forest text-white border-forest'
                      : 'border-[#d6dcd4] text-[#4e554d]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#d6dcd4] bg-white text-xs focus:outline-none focus:border-forest"
            required
          >
            <option value="">Select reason...</option>
            {(mode === 'cancel' ? CANCEL_REASONS : RETURN_REASONS).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Optional note or details..."
            className="w-full px-3 py-2 rounded-lg border border-[#d6dcd4] bg-white text-xs focus:outline-none focus:border-forest resize-none"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('');
                setError('');
              }}
              className="px-4 py-2 rounded-full border border-[#d6dcd4] text-[#4e554d]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2 rounded-full bg-forest hover:bg-forest-light text-white font-medium disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
