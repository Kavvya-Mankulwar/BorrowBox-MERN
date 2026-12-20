import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit3, PlusCircle, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { itemAPI } from '../services/api';
import { DEFAULT_ITEM_IMAGE } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const { data } = await itemAPI.getMyListings();
      setItems(data.data.items);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleToggleAvailability = async (item) => {
    const nextStatus =
      item.availabilityStatus === 'Available' ? 'Unavailable' : 'Available';
    try {
      const { data } = await itemAPI.update(item._id, {
        availabilityStatus: nextStatus,
      });
      setItems((prev) =>
        prev.map((el) => (el._id === item._id ? data.data.item : el))
      );
      toast.success(`Marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update availability.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await itemAPI.remove(deleteTarget._id);
      setItems((prev) => prev.filter((el) => el._id !== deleteTarget._id));
      toast.success('Listing deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete item.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your listings..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Listings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage items you have shared on BorrowBox.
          </p>
        </div>
        <Link
          to="/items/new"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Item
        </Link>
      </div>

      <div className="mt-8">
        {items.length === 0 ? (
          <EmptyState
            title="No listings yet"
            description="List an item you rarely use so neighbors can borrow it."
            action={
              <Link
                to="/items/new"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <PlusCircle className="h-4 w-4" />
                List Your First Item
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item) => {
              const isAvailable = item.availabilityStatus === 'Available';
              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row"
                >
                  <img
                    src={item.image || DEFAULT_ITEM_IMAGE}
                    alt={item.title}
                    className="h-32 w-full rounded-xl object-cover sm:w-36"
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_ITEM_IMAGE;
                    }}
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/items/${item._id}`}
                          className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {item.title}
                        </Link>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isAvailable
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.availabilityStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.category} • {item.condition} • {item.location}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {isAvailable ? (
                          <ToggleRight className="h-4 w-4 text-emerald-700" />
                        ) : (
                          <ToggleLeft className="h-4 w-4 text-slate-400" />
                        )}
                        {isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                      </button>

                      <Link
                        to={`/items/${item._id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
