import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, RotateCcw, Search, XCircle } from 'lucide-react';
import { requestAPI } from '../services/api';
import { formatDate } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function BorrowingRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionTarget, setActionTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await requestAPI.getSent();
      setRequests(data.data.requests);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load borrowing requests.');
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
    try {
      if (actionTarget.type === 'cancel') {
        const { data } = await requestAPI.cancel(actionTarget.request._id);
        setRequests((prev) =>
          prev.map((r) => (r._id === data.data.request._id ? data.data.request : r))
        );
        toast.success('Request cancelled.');
      } else if (actionTarget.type === 'return') {
        const { data } = await requestAPI.returnItem(actionTarget.request._id);
        setRequests((prev) =>
          prev.map((r) => (r._id === data.data.request._id ? data.data.request : r))
        );
        toast.success('Return initiated! Waiting for lender confirmation.');
      }
      setActionTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your borrowing requests..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          My Borrowing Requests
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track the status of items you have requested to borrow.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {requests.length === 0 ? (
          <EmptyState
            title="No borrowing requests sent"
            description="Explore the marketplace to find items available near you."
            action={
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Search className="h-4 w-4" />
                Browse Marketplace
              </Link>
            }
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
                    {req.item?.title || 'Unavailable Item'}
                  </Link>
                  <StatusBadge status={req.status} />
                  {req.returnRequested && req.status !== 'Returned' && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      Return Pending Confirmation
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600">
                  Lender: <span className="font-medium">{req.lender?.name}</span> (
                  {req.lender?.location})
                </p>

                <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(req.startDate)} → Return by {formatDate(req.returnDate)}
                </p>

                {req.message && (
                  <p className="text-xs text-slate-500 italic">
                    &ldquo;{req.message}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {req.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => setActionTarget({ type: 'cancel', request: req })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Request
                  </button>
                )}

                {['Approved', 'Active'].includes(req.status) && !req.returnRequested && (
                  <button
                    type="button"
                    onClick={() => setActionTarget({ type: 'return', request: req })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Initiate Return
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
          actionTarget?.type === 'cancel'
            ? 'Cancel Borrowing Request'
            : 'Initiate Item Return'
        }
        message={
          actionTarget?.type === 'cancel'
            ? `Are you sure you want to cancel your request for "${actionTarget?.request?.item?.title}"?`
            : `Notify ${actionTarget?.request?.lender?.name} that you are returning "${actionTarget?.request?.item?.title}"?`
        }
        confirmLabel={actionTarget?.type === 'cancel' ? 'Cancel Request' : 'Confirm'}
        confirmVariant={actionTarget?.type === 'cancel' ? 'danger' : 'primary'}
        onConfirm={handleConfirmAction}
        onCancel={() => setActionTarget(null)}
        loading={processing}
      />
    </div>
  );
}
