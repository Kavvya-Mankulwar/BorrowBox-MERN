import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  Info,
  MapPin,
  Tag,
  User,
} from 'lucide-react';
import { itemAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ITEM_IMAGE } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      try {
        const { data } = await itemAPI.getById(id);
        setItem(data.data.item);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Item not found.');
        navigate('/marketplace');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, navigate]);

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (new Date(returnDate) <= new Date(startDate)) {
      toast.error('Return date must be after start date.');
      return;
    }

    setSubmitting(true);
    try {
      await requestAPI.create({
        itemId: item._id,
        startDate,
        returnDate,
        message,
      });
      toast.success('Borrowing request sent!');
      navigate('/requests/sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading item details..." />;
  if (!item) return null;

  const isOwner = user && item.owner?._id === user._id;
  const isAvailable = item.availabilityStatus === 'Available';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-5">
        {/* Left: Image & Details */}
        <div className="space-y-6 lg:col-span-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <img
              src={item.image || DEFAULT_ITEM_IMAGE}
              alt={item.title}
              className="h-80 w-full object-cover"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_ITEM_IMAGE;
              }}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Tag className="h-3.5 w-3.5" />
                {item.category}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {item.availabilityStatus}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900">{item.title}</h1>

            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {item.location}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                Condition: {item.condition}
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-900">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>

            {item.borrowingInstructions && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <Info className="h-4 w-4" />
                  Borrowing Instructions
                </div>
                <p className="mt-1 text-sm text-emerald-800">
                  {item.borrowingInstructions}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Lender & Request Form */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-500 uppercase">Lender</h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-emerald-400">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{item.owner?.name}</p>
                <p className="text-xs text-slate-500">{item.owner?.location}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            {isOwner ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  You own this listing
                </h2>
                <p className="text-sm text-slate-600">
                  Manage availability, update details, or check incoming requests from
                  your dashboard.
                </p>
                <Link
                  to={`/items/${item._id}/edit`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Listing
                </Link>
              </div>
            ) : !isAvailable ? (
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-slate-900">
                  Currently Unavailable
                </h2>
                <p className="text-sm text-slate-600">
                  This item is currently lent out or marked unavailable by the owner.
                </p>
              </div>
            ) : !isAuthenticated ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Want to borrow this?
                </h2>
                <p className="text-sm text-slate-600">
                  Log in or create an account to send a borrowing request to{' '}
                  {item.owner?.name}.
                </p>
                <Link
                  to="/login"
                  className="block w-full rounded-xl bg-emerald-700 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Log In to Request
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBorrowSubmit} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-emerald-700" />
                  <h2 className="text-lg font-semibold text-slate-900">
                    Request to Borrow
                  </h2>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Expected Return Date
                  </label>
                  <input
                    type="date"
                    required
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Message to Lender <span className="text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly explain what you need it for and pickup timing..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  {submitting ? 'Sending Request...' : 'Send Borrowing Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
