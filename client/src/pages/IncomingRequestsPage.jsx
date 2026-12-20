import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Check, CheckCircle2, X } from 'lucide-react';
import { requestAPI } from '../services/api';
import { formatDate } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function IncomingRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionTarget, setActionTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await requestAPI.getReceived();
      setRequests(data.data.requests);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load incoming requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleConfirmAction = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    const { type, request } = actionTarget;
    try {
      let res;
      if (type === 'approve') {
        res = await requestAPI.approve(request._id);
        toast.success('Request approved!');
      } else if (type === 'reject') {
        res = await requestAPI.reject(request._id);
        toast.success('Request rejected.');
      } else if (type === 'return') {
        res = await requestAPI.returnItem(request._id);
        toast.success('Return confirmed and item marked Available.');
      }

      if (res?.data?.data?.request) {
        setRequests((prev) =>
          prev.map((r) => (r._id === res.data.data.request._id ? res.data.data.request : r))
        );
      }
      setActionTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading incoming requests..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Incoming Requests
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review borrowing requests for your listed items and confirm returns.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {requests.length === 0 ? (
          <EmptyState
            title="No incoming requests"
            description="When someone requests to borrow one of your items, it will appear here."
          />
        ) : (
          requests.map((req) => (
            <div
              key={req._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/items/${req.item?._id}`}
                    className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                  >
                    {req.item?.title || 'Item'}
                  </Link>
                  <StatusBadge status={req.status} />
                  {req.returnRequested && req.status !== 'Returned' && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                      Borrower Initiated Return
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600">
                  Borrower: <span className="font-medium">{req.borrower?.name}</span> •{' '}
                  {req.borrower?.email}
                  {req.borrower?.phone ? ` • ${req.borrower.phone}` : ''}
                </p>

                <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(req.startDate)} → {formatDate(req.returnDate)}
                </p>

                {req.message && (
                  <p className="text-xs text-slate-500 italic">
                    &ldquo;{req.message}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {req.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActionTarget({ type: 'approve', request: req })}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionTarget({ type: 'reject', request: req })}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}

                {['Approved', 'Active'].includes(req.status) && (
                  <button
                    type="button"
                    onClick={() => setActionTarget({ type: 'return', request: req })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Return
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(actionTarget)}
        title={
          actionTarget?.type === 'approve'
            ? 'Approve Borrowing Request'
            : actionTarget?.type === 'reject'
            ? 'Reject Borrowing Request'
            : 'Confirm Item Return'
        }
        message={
          actionTarget?.type === 'approve'
            ? `Approve ${actionTarget?.request?.borrower?.name}'s request to borrow "${actionTarget?.request?.item?.title}"?`
            : actionTarget?.type === 'reject'
            ? `Reject ${actionTarget?.request?.borrower?.name}'s request for "${actionTarget?.request?.item?.title}"?`
            : `Confirm that "${actionTarget?.request?.item?.title}" has been returned in good condition? This will mark the item Available again.`
        }
        confirmLabel={
          actionTarget?.type === 'approve'
            ? 'Approve'
            : actionTarget?.type === 'reject'
            ? 'Reject'
            : 'Confirm Return'
        }
        confirmVariant={actionTarget?.type === 'reject' ? 'danger' : 'primary'}
        onConfirm={handleConfirmAction}
        onCancel={() => setActionTarget(null)}
        loading={processing}
      />
    </div>
  );
}
