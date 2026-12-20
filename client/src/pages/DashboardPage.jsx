import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Inbox,
  Package,
  PlusCircle,
  Send,
} from 'lucide-react';
import { dashboardAPI, itemAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myItems, setMyItems] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [statsRes, itemsRes, sentRes, receivedRes] = await Promise.all([
          dashboardAPI.getStats(),
          itemAPI.getMyListings(),
          requestAPI.getSent(),
          requestAPI.getReceived(),
        ]);
        setStats(statsRes.data.data.stats);
        setMyItems(itemsRes.data.data.items);
        setSentRequests(sentRes.data.data.requests);
        setReceivedRequests(receivedRes.data.data.requests);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  const statCards = [
    {
      label: 'Total Listed Items',
      value: stats?.totalListedItems ?? 0,
      icon: Package,
      color: 'bg-slate-900 text-emerald-400',
    },
    {
      label: 'Pending Incoming',
      value: stats?.pendingIncomingRequests ?? 0,
      icon: Inbox,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Active Lending',
      value: stats?.activeLendingTransactions ?? 0,
      icon: Clock,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Active Borrowing',
      value: stats?.activeBorrowingTransactions ?? 0,
      icon: Send,
      color: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'Completed Returns',
      value: stats?.completedReturns ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-700 text-white',
    },
  ];

  const historyItems = [
    ...sentRequests.filter((r) => r.status === 'Returned').map((r) => ({ ...r, role: 'Borrowed' })),
    ...receivedRequests.filter((r) => r.status === 'Returned').map((r) => ({ ...r, role: 'Lent' })),
  ].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of your listings, borrowing requests, and return history.
          </p>
        </div>
        <Link
          to="/items/new"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800"
        >
          <PlusCircle className="h-4 w-4" />
          List New Item
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Grid Sections */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* My Listings Preview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">My Listings</h2>
            <Link
              to="/my-listings"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
            >
              Manage all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {myItems.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You haven&apos;t listed any items yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {myItems.slice(0, 4).map((item) => (
                <li key={item._id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      to={`/items/${item._id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">{item.category}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.availabilityStatus === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.availabilityStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Incoming Requests Preview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Incoming Requests</h2>
            <Link
              to="/requests/received"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {receivedRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No incoming requests yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {receivedRequests.slice(0, 4).map((req) => (
                <li key={req._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.item?.title || 'Deleted Item'}
                    </p>
                    <p className="text-xs text-slate-500">
                      From {req.borrower?.name} • {formatDate(req.startDate)} –{' '}
                      {formatDate(req.returnDate)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* My Borrowing Requests Preview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              My Borrowing Requests
            </h2>
            <Link
              to="/requests/sent"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {sentRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You haven&apos;t sent any borrowing requests yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {sentRequests.slice(0, 4).map((req) => (
                <li key={req._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.item?.title || 'Deleted Item'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Lender: {req.lender?.name} • Return by {formatDate(req.returnDate)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Borrowing History */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">Borrowing History</h2>
          {historyItems.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Completed borrowing and lending transactions will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {historyItems.slice(0, 5).map((req) => (
                <li key={req._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.item?.title || 'Item'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {req.role} • Returned {formatDate(req.returnedAt || req.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
